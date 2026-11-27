from typing import Any, List, Optional
from fastapi import APIRouter, Depends, Header, Query, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import select
from backend.app.api.deps import get_db, get_optional_current_user
from backend.app.models.cart import Cart, CartItem
from backend.app.models.product import Product, ProductVariant
from backend.app.models.promotion import Coupon
from backend.app.models.user import User
from backend.app.services.order_service import OrderService
from backend.app.core.exceptions import EntityNotFoundException, InsufficientInventoryException

router = APIRouter()


class CartItemAddPayload(BaseModel):
    productId: str
    variantId: str
    quantity: int = Field(1, ge=1)


class CartItemUpdatePayload(BaseModel):
    quantity: int = Field(..., ge=0)


class CartSyncItem(BaseModel):
    productId: str
    variantId: str
    quantity: int = Field(1, ge=1)


class CartSyncPayload(BaseModel):
    items: List[CartSyncItem] = []


def _get_or_create_active_cart(
    db: Session,
    current_user: Optional[User],
    guest_session_id: Optional[str],
) -> Cart:
    if current_user:
        cart = db.scalars(
            select(Cart).where(Cart.user_id == current_user.id, Cart.status == "active")
        ).first()
        if not cart:
            cart = Cart(user_id=current_user.id, status="active")
            db.add(cart)
            db.commit()
            db.refresh(cart)
        return cart

    session_key = (guest_session_id or "guest-default").strip()[:64]
    cart = db.scalars(
        select(Cart).where(Cart.guest_session_id == session_key, Cart.status == "active")
    ).first()
    if not cart:
        cart = Cart(guest_session_id=session_key, status="active")
        db.add(cart)
        db.commit()
        db.refresh(cart)
    return cart


def _format_cart_response(
    db: Session,
    cart: Cart,
    delivery_tier: str = "room_of_choice",
    promo_code: Optional[str] = None,
) -> dict:
    items_out = []
    subtotal = 0.0

    for ci in cart.items:
        product = ci.product or db.get(Product, ci.product_id)
        variant = ci.variant or db.get(ProductVariant, ci.variant_id)
        if not product or not variant:
            continue

        unit_price = round(float(product.base_price) + float(variant.price_adjustment or 0.0), 2)
        available_stock = max(0, int(variant.stock_quantity) - int(variant.reserved_quantity))
        hero_img = (
            variant.images_json.get("hero")
            if isinstance(variant.images_json, dict) and variant.images_json.get("hero")
            else "/product-sofa-1.jpg"
        )
        seller_name = product.seller.business_name if product.seller else "Artisan Workshop"

        subtotal += unit_price * ci.quantity
        items_out.append({
            "productId": product.id,
            "variantId": variant.id,
            "title": product.title,
            "slug": product.slug,
            "colorName": variant.color_name,
            "hexColor": variant.hex_color,
            "fabricName": variant.fabric_name,
            "unitPrice": unit_price,
            "quantity": ci.quantity,
            "availableStock": available_stock,
            "inStock": available_stock >= ci.quantity and available_stock > 0,
            "thumbnail": hero_img,
            "dimensions": product.dimensions_json or {},
            "requiresFreight": product.requires_freight,
            "sellerName": seller_name,
        })

    subtotal = round(subtotal, 2)
    discount_amount = 0.0
    applied_promo = None

    if promo_code:
        clean_code = promo_code.strip().upper()
        coupon = db.scalars(
            select(Coupon).where(Coupon.code == clean_code, Coupon.is_active == True)
        ).first()
        if coupon and subtotal >= coupon.min_spend:
            if coupon.discount_type == "percentage":
                discount_amount = round(subtotal * (coupon.discount_value / 100.0), 2)
            else:
                discount_amount = min(subtotal, round(coupon.discount_value, 2))
            applied_promo = coupon.code

    shipping_fee = OrderService.calculate_shipping(delivery_tier, subtotal) if subtotal > 0 else 0.0
    taxable = max(0.0, subtotal - discount_amount)
    tax_amount = round(taxable * 0.0825, 2)
    total_amount = round(taxable + shipping_fee + tax_amount, 2)

    return {
        "id": cart.id,
        "items": items_out,
        "subtotal": subtotal,
        "discountAmount": discount_amount,
        "appliedPromoCode": applied_promo,
        "shippingFee": shipping_fee,
        "taxAmount": tax_amount,
        "totalAmount": total_amount,
        "itemsCount": sum(i["quantity"] for i in items_out),
    }


@router.get("")
def get_cart(
    deliveryTier: str = Query("room_of_choice"),
    promoCode: Optional[str] = Query(None),
    x_guest_session: Optional[str] = Header(None),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    cart = _get_or_create_active_cart(db, current_user, x_guest_session)
    return _format_cart_response(db, cart, deliveryTier, promoCode)


@router.post("/items")
def add_cart_item(
    payload: CartItemAddPayload,
    deliveryTier: str = Query("room_of_choice"),
    promoCode: Optional[str] = Query(None),
    x_guest_session: Optional[str] = Header(None),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    product = db.get(Product, payload.productId)
    variant = db.get(ProductVariant, payload.variantId)
    if not product or not variant or variant.product_id != product.id:
        raise EntityNotFoundException("ProductVariant", payload.variantId)

    available = max(0, int(variant.stock_quantity) - int(variant.reserved_quantity))
    cart = _get_or_create_active_cart(db, current_user, x_guest_session)

    existing = next((i for i in cart.items if i.variant_id == variant.id), None)
    desired_qty = payload.quantity + (existing.quantity if existing else 0)
    if desired_qty > available:
        raise InsufficientInventoryException(product.title, desired_qty, available)

    authoritative_price = round(float(product.base_price) + float(variant.price_adjustment or 0.0), 2)
    if existing:
        existing.quantity = desired_qty
        existing.unit_price_snapshot = authoritative_price
    else:
        db.add(
            CartItem(
                cart_id=cart.id,
                product_id=product.id,
                variant_id=variant.id,
                quantity=payload.quantity,
                unit_price_snapshot=authoritative_price,
            )
        )

    db.commit()
    db.refresh(cart)
    return _format_cart_response(db, cart, deliveryTier, promoCode)


@router.patch("/items/{variant_id}")
def update_cart_item(
    variant_id: str,
    payload: CartItemUpdatePayload,
    deliveryTier: str = Query("room_of_choice"),
    promoCode: Optional[str] = Query(None),
    x_guest_session: Optional[str] = Header(None),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    cart = _get_or_create_active_cart(db, current_user, x_guest_session)
    existing = next((i for i in cart.items if i.variant_id == variant_id), None)
    if not existing:
        raise EntityNotFoundException("CartItem", variant_id)

    if payload.quantity <= 0:
        db.delete(existing)
        db.commit()
        db.refresh(cart)
        return _format_cart_response(db, cart, deliveryTier, promoCode)

    variant = db.get(ProductVariant, variant_id)
    product = db.get(Product, existing.product_id)
    if not variant or not product:
        raise EntityNotFoundException("ProductVariant", variant_id)

    available = max(0, int(variant.stock_quantity) - int(variant.reserved_quantity))
    if payload.quantity > available:
        raise InsufficientInventoryException(product.title, payload.quantity, available)

    existing.quantity = payload.quantity
    existing.unit_price_snapshot = round(float(product.base_price) + float(variant.price_adjustment or 0.0), 2)
    db.commit()
    db.refresh(cart)
    return _format_cart_response(db, cart, deliveryTier, promoCode)


@router.delete("/items/{variant_id}")
def remove_cart_item(
    variant_id: str,
    deliveryTier: str = Query("room_of_choice"),
    promoCode: Optional[str] = Query(None),
    x_guest_session: Optional[str] = Header(None),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    cart = _get_or_create_active_cart(db, current_user, x_guest_session)
    existing = next((i for i in cart.items if i.variant_id == variant_id), None)
    if existing:
        db.delete(existing)
        db.commit()
        db.refresh(cart)
    return _format_cart_response(db, cart, deliveryTier, promoCode)


@router.delete("")
def clear_cart(
    x_guest_session: Optional[str] = Header(None),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    cart = _get_or_create_active_cart(db, current_user, x_guest_session)
    for item in list(cart.items):
        db.delete(item)
    db.commit()
    db.refresh(cart)
    return _format_cart_response(db, cart)


@router.post("/sync")
def sync_guest_cart_after_login(
    payload: CartSyncPayload,
    deliveryTier: str = Query("room_of_choice"),
    promoCode: Optional[str] = Query(None),
    x_guest_session: Optional[str] = Header(None),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    cart = _get_or_create_active_cart(db, current_user, x_guest_session)

    for entry in payload.items:
        product = db.get(Product, entry.productId)
        variant = db.get(ProductVariant, entry.variantId)
        if not product or not variant or variant.product_id != product.id:
            continue

        available = max(0, int(variant.stock_quantity) - int(variant.reserved_quantity))
        if available <= 0:
            continue

        existing = next((i for i in cart.items if i.variant_id == variant.id), None)
        target_qty = min(available, entry.quantity + (existing.quantity if existing else 0))
        unit_price = round(float(product.base_price) + float(variant.price_adjustment or 0.0), 2)

        if existing:
            existing.quantity = target_qty
            existing.unit_price_snapshot = unit_price
        else:
            db.add(
                CartItem(
                    cart_id=cart.id,
                    product_id=product.id,
                    variant_id=variant.id,
                    quantity=target_qty,
                    unit_price_snapshot=unit_price,
                )
            )

    db.commit()
    db.refresh(cart)
    return _format_cart_response(db, cart, deliveryTier, promoCode)
