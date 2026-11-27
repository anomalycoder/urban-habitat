from typing import Any, List
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import select
from backend.app.api.deps import get_db, get_current_user
from backend.app.models.cart import Wishlist, WishlistItem
from backend.app.models.product import Product
from backend.app.models.user import User
from backend.app.services.product_service import ProductService
from backend.app.core.exceptions import EntityNotFoundException

router = APIRouter()


class WishlistSyncPayload(BaseModel):
    productIds: List[str] = []


def _get_or_create_wishlist(db: Session, user: User) -> Wishlist:
    wl = db.scalars(select(Wishlist).where(Wishlist.user_id == user.id)).first()
    if not wl:
        wl = Wishlist(user_id=user.id, title="Your Saved Pieces")
        db.add(wl)
        db.commit()
        db.refresh(wl)
    return wl


def _format_wishlist(db: Session, wl: Wishlist) -> dict:
    products = []
    seen = set()
    for wi in wl.items:
        if wi.product_id in seen:
            continue
        product = wi.product or db.get(Product, wi.product_id)
        if not product:
            continue
        seen.add(wi.product_id)
        products.append(ProductService._format_product(product))

    return {
        "id": wl.id,
        "userId": wl.user_id,
        "title": wl.title,
        "items": products,
        "count": len(products),
    }


@router.get("")
def get_wishlist(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    wl = _get_or_create_wishlist(db, current_user)
    return _format_wishlist(db, wl)


@router.post("/items/{product_id}")
def add_to_wishlist(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    product = db.get(Product, product_id)
    if not product:
        raise EntityNotFoundException("Product", product_id)

    wl = _get_or_create_wishlist(db, current_user)
    already_exists = any(wi.product_id == product_id for wi in wl.items)
    if not already_exists:
        db.add(WishlistItem(wishlist_id=wl.id, product_id=product_id))
        db.commit()
        db.refresh(wl)

    return _format_wishlist(db, wl)


@router.delete("/items/{product_id}")
def remove_from_wishlist(
    product_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    wl = _get_or_create_wishlist(db, current_user)
    for wi in list(wl.items):
        if wi.product_id == product_id:
            db.delete(wi)
    db.commit()
    db.refresh(wl)
    return _format_wishlist(db, wl)


@router.delete("")
def clear_wishlist(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    wl = _get_or_create_wishlist(db, current_user)
    for wi in list(wl.items):
        db.delete(wi)
    db.commit()
    db.refresh(wl)
    return _format_wishlist(db, wl)


@router.post("/sync")
def sync_wishlist(
    payload: WishlistSyncPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    wl = _get_or_create_wishlist(db, current_user)
    existing_ids = {wi.product_id for wi in wl.items}

    for pid in payload.productIds:
        if pid in existing_ids:
            continue
        product = db.get(Product, pid)
        if product:
            db.add(WishlistItem(wishlist_id=wl.id, product_id=pid))
            existing_ids.add(pid)

    db.commit()
    db.refresh(wl)
    return _format_wishlist(db, wl)
