import random
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from sqlalchemy import select, desc
from backend.app.models.order import Order, OrderItem, OrderStatusHistory, Shipment
from backend.app.models.product import ProductVariant
from backend.app.models.seller import SellerProfile, SellerPayout
from backend.app.models.payment import PlatformCommission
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
    def _format_order(order: Order) -> Dict[str, Any]:
        items = []
        for it in order.items:
            items.append({
                "id": it.id,
                "productId": it.product_id,
                "variantId": it.variant_id,
                "title": it.title,
                "colorName": it.color_name,
                "thumbnail": it.thumbnail_url,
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
        # 1. Validate items and inventory
        computed_subtotal = 0.0
        validated_items = []

        for req_item in payload.items:
            variant = db.get(ProductVariant, req_item.variantId)
            if not variant:
                raise EntityNotFoundException("ProductVariant", req_item.variantId)

            available = variant.stock_quantity - variant.reserved_quantity
            if available < req_item.quantity:
                raise InsufficientInventoryException(
                    product_title=req_item.title,
                    requested=req_item.quantity,
                    available=max(0, available),
                )

            item_total = req_item.unitPrice * req_item.quantity
            computed_subtotal += item_total
            validated_items.append((req_item, variant, item_total))

        # 2. Server-side authoritative monetary calculation
        shipping_fee = cls.calculate_shipping(payload.deliveryTier, computed_subtotal)
        tax_rate = 0.0825 # 8.25% sales tax
        tax_amount = round(computed_subtotal * tax_rate, 2)
        discount_amount = payload.discountAmount or 0.00
        total_amount = round(computed_subtotal + shipping_fee + tax_amount - discount_amount, 2)

        # 3. Create Order
        random_num = random.randint(10000, 99999)
        order_number = f"FV-2026-{random_num}"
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

        # 4. Create OrderItems, decrement stock & compute multi-vendor commission splits
        for req_item, variant, item_total in validated_items:
            seller_id = req_item.sellerId or (variant.product.seller_id if variant.product else None)
            if not seller_id:
                # Default seller if unassigned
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
                unit_price=req_item.unitPrice,
                quantity=req_item.quantity,
                total_price=item_total,
            )
            db.add(order_item)

            # Decrement inventory stock
            variant.stock_quantity = max(0, variant.stock_quantity - req_item.quantity)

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

        # 5. Order history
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
    def get_by_id(cls, db: Session, order_id: str) -> Optional[Dict[str, Any]]:
        order = db.scalars(
            select(Order).where(
                (Order.id == order_id) | (Order.order_number == order_id)
            )
        ).first()
        if not order:
            return None
        return cls._format_order(order)

    @classmethod
    def get_customer_orders(cls, db: Session, customer_id: str) -> List[Dict[str, Any]]:
        orders = db.scalars(
            select(Order).where(Order.user_id == customer_id).order_by(desc(Order.created_at))
        ).all()
        return [cls._format_order(o) for o in orders]

    @classmethod
    def get_all_orders(cls, db: Session) -> List[Dict[str, Any]]:
        orders = db.scalars(select(Order).order_by(desc(Order.created_at))).all()
        return [cls._format_order(o) for o in orders]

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
