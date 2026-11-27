import random
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from sqlalchemy import select, desc, update
from backend.app.models.order import Order, OrderItem, OrderStatusHistory, Shipment
from backend.app.models.product import ProductVariant
from backend.app.models.seller import SellerProfile, SellerPayout
from backend.app.models.payment import PlatformCommission
from backend.app.models.promotion import Coupon, CouponUsage
from backend.app.schemas.order import OrderCreateRequest
from backend.app.core.exceptions import EntityNotFoundException, InsufficientInventoryException, BadRequestException


DELIVERY_TIER_CONFIG = {
    "curbside": {
        "title": "Standard Freight Curbside",
        "price": 99.00,
        "free_threshold": 1500.00,
        "carrier": "CEVA Freight Curbside",
    },
    "room_of_choice": {
        "title": "Room of Choice Inside Placement",
        "price": 179.00,
        "free_threshold": 2500.00,
        "carrier": "CEVA Logistics Room of Choice",
    },
    "white_glove": {
        "title": "White-Glove Inside Placement & Assembly",
        "price": 249.00,
        "free_threshold": 3500.00,
        "carrier": "CEVA Logistics White-Glove White Glove",
    },
}


class OrderService:
    @staticmethod
    def _resolve_thumbnail(item: OrderItem, db: Optional[Session] = None) -> str:
        raw = item.thumbnail_url or ""
        broken_patterns = ("photo-1580481077190", "photo-1595428774223", "photo-1505693416388")
        is_broken_or_incomplete = (
            not raw
            or any(p in raw for p in broken_patterns) and "auto=format" not in raw
            or "photo-1580481077190" in raw
        )
        if not is_broken_or_incomplete:
            return raw

        if db is not None and item.variant_id:
            variant = db.get(ProductVariant, item.variant_id)
            if variant and isinstance(variant.images_json, dict):
                hero = variant.images_json.get("hero")
                if hero:
                    return hero

        fallback_map = {
            "prod-1": "/product-sofa-1.jpg",
            "prod-2": "/product-table-1.jpg",
            "prod-3": "/product-chair-1.jpg",
            "prod-4": "/product-credenza-1.jpg",
        }
        return fallback_map.get(item.product_id, "/product-sofa-1.jpg")

    @staticmethod
    def _format_order(order: Order, db: Optional[Session] = None) -> Dict[str, Any]:
        items = []
        for it in order.items:
            items.append({
                "id": it.id,
                "productId": it.product_id,
                "variantId": it.variant_id,
                "title": it.title,
                "colorName": it.color_name,
                "thumbnail": OrderService._resolve_thumbnail(it, db),
                "unitPrice": it.unit_price,
                "quantity": it.quantity,
                "totalPrice": it.total_price,
                "sellerId": it.seller_id,
            })

        return {
            "id": order.id,
            "orderNumber": order.order_number,
            "customerId": order.user_id,
            "customerName": order.customer_name,
            "customerEmail": order.customer_email,
            "status": order.status,
            "items": items,
            "subtotal": order.subtotal,
            "shippingFee": order.shipping_fee,
            "taxAmount": order.tax_amount,
            "discountAmount": order.discount_amount,
            "totalAmount": order.total_amount,
            "deliveryTier": order.delivery_tier,
            "shippingAddress": order.shipping_address_json or {},
            "trackingNumber": order.tracking_number,
            "freightCarrier": order.freight_carrier,
            "deliveryAppointmentWindow": order.delivery_appointment_window,
            "createdAt": order.created_at.isoformat() if hasattr(order.created_at, "isoformat") else str(order.created_at),
        }

    @classmethod
    def calculate_shipping(cls, tier: str, subtotal: float) -> float:
        config = DELIVERY_TIER_CONFIG.get(tier, DELIVERY_TIER_CONFIG["room_of_choice"])
        if subtotal >= config["free_threshold"]:
            return 0.00
        return config["price"]

    @classmethod
    def create_order(cls, db: Session, payload: OrderCreateRequest, user_id: Optional[str] = None) -> Dict[str, Any]:
        # 1. Validate items and inventory strictly using authoritative database prices and atomic conditional reserve
        computed_subtotal = 0.0
        validated_items = []

        for req_item in payload.items:
            variant = db.get(ProductVariant, req_item.variantId)
            if not variant:
                raise EntityNotFoundException("ProductVariant", req_item.variantId)

            # Atomic conditional decrement: prevents concurrent overselling race conditions
            stmt = (
                update(ProductVariant)
                .where(
                    ProductVariant.id == req_item.variantId,
                    (ProductVariant.stock_quantity - ProductVariant.reserved_quantity) >= req_item.quantity,
                )
                .values(stock_quantity=ProductVariant.stock_quantity - req_item.quantity)
            )
            result = db.execute(stmt)
            if result.rowcount == 0:
                raise InsufficientInventoryException(
                    product_title=req_item.title,
                    requested=req_item.quantity,
                    available=max(0, variant.stock_quantity - variant.reserved_quantity),
                )

            # Security: authoritatively compute unit price from database to prevent price tampering
            authoritative_unit_price = (
                variant.product.base_price + variant.price_adjustment
                if variant.product
                else req_item.unitPrice
            )
            item_total = authoritative_unit_price * req_item.quantity
            computed_subtotal += item_total
            validated_items.append((req_item, variant, authoritative_unit_price, item_total))

        # 2. Coupon Validation & Dynamic Discount
        discount_amount = 0.0
        applied_coupon = None
        if payload.couponCode:
            code_clean = payload.couponCode.strip().upper()
            coupon = db.scalars(select(Coupon).where(Coupon.code == code_clean, Coupon.is_active == True)).first()
            if not coupon:
                raise BadRequestException(f"Coupon code '{payload.couponCode}' is invalid or expired.")

            now = datetime.now(timezone.utc)
            if coupon.valid_until and coupon.valid_until.replace(tzinfo=timezone.utc) < now:
                raise BadRequestException(f"Coupon code '{payload.couponCode}' has expired.")

            if computed_subtotal < coupon.min_spend:
                raise BadRequestException(f"Coupon '{payload.couponCode}' requires a minimum spend of ${coupon.min_spend:.2f}.")

            if coupon.max_uses and coupon.used_count >= coupon.max_uses:
                raise BadRequestException(f"Coupon '{payload.couponCode}' usage limit has been reached.")

            if coupon.discount_type == "percentage":
                discount_amount = round(computed_subtotal * (coupon.discount_value / 100.0), 2)
            else:
                discount_amount = min(computed_subtotal, coupon.discount_value)

            applied_coupon = coupon

        # 3. Server-side authoritative monetary calculation
        shipping_fee = cls.calculate_shipping(payload.deliveryTier, computed_subtotal)
        tax_rate = 0.0825 # 8.25% sales tax
        taxable_subtotal = max(0.0, computed_subtotal - discount_amount)
        tax_amount = round(taxable_subtotal * tax_rate, 2)
        total_amount = round(taxable_subtotal + shipping_fee + tax_amount, 2)

        # 4. Create Order with collision-resilient order number
        while True:
            random_num = random.randint(10000, 99999)
            order_number = f"FV-2026-{random_num}"
            if not db.scalars(select(Order).where(Order.order_number == order_number)).first():
                break
        tracking_number = f"FRG-{random_num}-CEVA"
        tier_info = DELIVERY_TIER_CONFIG.get(payload.deliveryTier, DELIVERY_TIER_CONFIG["room_of_choice"])

        order = Order(
            order_number=order_number,
            user_id=user_id or payload.customerId,
            customer_name=payload.customerName,
            customer_email=payload.customerEmail,
            status="paid", # Simulated instantaneous payment capture
            subtotal=computed_subtotal,
            shipping_fee=shipping_fee,
            tax_amount=tax_amount,
            discount_amount=discount_amount,
            total_amount=total_amount,
            delivery_tier=payload.deliveryTier,
            shipping_address_json=payload.shippingAddress.model_dump(),
            tracking_number=tracking_number,
            freight_carrier=tier_info["carrier"],
            delivery_appointment_window="Est. 4–6 Business Days (Pre-Call scheduled)",
        )
        db.add(order)
        db.flush()

        # Record coupon usage if applied
        if applied_coupon:
            usage = CouponUsage(
                coupon_id=applied_coupon.id,
                order_id=order.id,
                user_id=order.user_id,
                discount_applied=discount_amount,
            )
            db.add(usage)
            applied_coupon.used_count += 1

        # 5. Create OrderItems, decrement stock & compute multi-vendor commission splits
        for req_item, variant, unit_price, item_total in validated_items:
            seller_id = req_item.sellerId or (variant.product.seller_id if variant.product else None)
            if not seller_id:
                first_seller = db.scalars(select(SellerProfile)).first()
                seller_id = first_seller.id if first_seller else "sel-default"

            order_item = OrderItem(
                order_id=order.id,
                product_id=req_item.productId,
                variant_id=req_item.variantId,
                seller_id=seller_id,
                title=req_item.title,
                color_name=req_item.colorName,
                thumbnail_url=req_item.thumbnail,
                unit_price=unit_price,
                quantity=req_item.quantity,
                total_price=item_total,
            )
            db.add(order_item)

            # Record commission and seller payout
            seller = db.get(SellerProfile, seller_id)
            commission_rate = seller.commission_rate if seller else 0.15
            commission_fee = round(item_total * commission_rate, 2)
            net_payout = round(item_total - commission_fee, 2)

            platform_comm = PlatformCommission(
                order_id=order.id,
                seller_id=seller_id,
                order_subtotal=item_total,
                commission_rate=commission_rate,
                commission_amount=commission_fee,
            )
            db.add(platform_comm)

            if seller:
                seller_payout = SellerPayout(
                    seller_id=seller_id,
                    order_id=order.id,
                    gross_amount=item_total,
                    commission_amount=commission_fee,
                    net_payout_amount=net_payout,
                    status="pending",
                )
                db.add(seller_payout)

        # 6. Order history
        history = OrderStatusHistory(
            order_id=order.id,
            from_status="pending_payment",
            to_status="paid",
            notes="Order placed and payment successfully captured.",
        )
        db.add(history)

        db.commit()
        db.refresh(order)
        return cls._format_order(order)

    @classmethod
    def cancel_order(cls, db: Session, order_id: str, reason: Optional[str] = None) -> Dict[str, Any]:
        order = db.get(Order, order_id)
        if not order:
            raise EntityNotFoundException("Order", order_id)

        cancellable_states = ["pending_payment", "paid", "processing"]
        if order.status not in cancellable_states:
            raise BadRequestException(f"Order cannot be cancelled in '{order.status}' state.")

        # Replenish inventory stock
        for it in order.items:
            variant = db.get(ProductVariant, it.variant_id)
            if variant:
                variant.stock_quantity += it.quantity

        old_status = order.status
        order.status = "cancelled"

        history = OrderStatusHistory(
            order_id=order.id,
            from_status=old_status,
            to_status="cancelled",
            notes=reason or "Order cancelled by customer. Stock replenished.",
        )
        db.add(history)
        db.commit()
        db.refresh(order)
        return cls._format_order(order)

    @classmethod
    def request_return(cls, db: Session, order_id: str, reason: Optional[str] = None) -> Dict[str, Any]:
        order = db.get(Order, order_id)
        if not order:
            raise EntityNotFoundException("Order", order_id)

        if order.status != "delivered":
            raise BadRequestException("Returns can only be requested for delivered orders.")

        old_status = order.status
        order.status = "return_requested"
        history = OrderStatusHistory(
            order_id=order.id,
            from_status=old_status,
            to_status="return_requested",
            notes=reason or "Customer requested freight pickup & return.",
        )
        db.add(history)
        db.commit()
        db.refresh(order)
        return cls._format_order(order, db)

    @classmethod
    def get_by_id(cls, db: Session, order_id: str) -> Optional[Dict[str, Any]]:
        order = db.scalars(
            select(Order).where(
                (Order.id == order_id) | (Order.order_number == order_id)
            )
        ).first()
        if not order:
            return None
        return cls._format_order(order, db)

    @classmethod
    def get_customer_orders(cls, db: Session, customer_id: str) -> List[Dict[str, Any]]:
        orders = db.scalars(
            select(Order).where(Order.user_id == customer_id).order_by(desc(Order.created_at))
        ).all()
        return [cls._format_order(o, db) for o in orders]

    @classmethod
    def get_all_orders(cls, db: Session) -> List[Dict[str, Any]]:
        orders = db.scalars(select(Order).order_by(desc(Order.created_at))).all()
        return [cls._format_order(o, db) for o in orders]

    @classmethod
    def update_status(cls, db: Session, order_id: str, new_status: str, notes: Optional[str] = None) -> bool:
        order = db.get(Order, order_id)
        if not order:
            raise EntityNotFoundException("Order", order_id)

        old_status = order.status
        order.status = new_status
        history = OrderStatusHistory(
            order_id=order.id,
            from_status=old_status,
            to_status=new_status,
            notes=notes or f"Status updated to {new_status}",
        )
        db.add(history)
        db.commit()
        return True

    @classmethod
    def get_tracking_info(cls, db: Session, order_id: str) -> Dict[str, Any]:
        order = db.scalars(
            select(Order).where(
                (Order.id == order_id) | (Order.order_number == order_id)
            )
        ).first()
        if not order:
            raise EntityNotFoundException("Order", order_id)

        history_events = [
            {
                "status": h.to_status,
                "timestamp": h.created_at.isoformat() if hasattr(h.created_at, "isoformat") else str(h.created_at),
                "notes": h.notes,
            }
            for h in order.status_history
        ]

        return {
            "orderNumber": order.order_number,
            "status": order.status,
            "carrier": order.freight_carrier,
            "trackingNumber": order.tracking_number,
            "deliveryAppointmentWindow": order.delivery_appointment_window,
            "deliveryTier": order.delivery_tier,
            "events": history_events,
        }
