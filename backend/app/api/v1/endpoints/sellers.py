from typing import Any, Optional
from fastapi import APIRouter, Depends, Query, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from backend.app.api.deps import get_db, get_current_user
from backend.app.schemas.product import ProductCreate
from backend.app.services.seller_service import SellerService
from backend.app.services.product_service import ProductService
from backend.app.models.user import User

router = APIRouter()


class InventoryUpdateRequest(BaseModel):
    newStock: int


@router.get("")
def list_sellers(db: Session = Depends(get_db)) -> Any:
    return SellerService.get_all_sellers(db)


@router.get("/{seller_id}/profile")
def get_seller_profile(seller_id: str, db: Session = Depends(get_db)) -> Any:
    profile = SellerService.get_seller_profile(db, seller_id)
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Seller profile '{seller_id}' not found",
        )
    return profile


@router.get("/{seller_id}/products")
def get_seller_products(seller_id: str, db: Session = Depends(get_db)) -> Any:
    return SellerService.get_seller_products(db, seller_id)


@router.get("/{seller_id}/orders")
def get_seller_orders(seller_id: str, db: Session = Depends(get_db)) -> Any:
    return SellerService.get_seller_orders(db, seller_id)


@router.post("/{seller_id}/products", status_code=status.HTTP_201_CREATED)
def create_seller_product(
    seller_id: str,
    product_in: ProductCreate,
    db: Session = Depends(get_db),
) -> Any:
    return ProductService.create_product(db, seller_id, product_in)


@router.patch("/products/{product_id}/variants/{variant_id}/inventory")
def update_product_inventory(
    product_id: str,
    variant_id: str,
    payload: InventoryUpdateRequest,
    db: Session = Depends(get_db),
) -> Any:
    success = ProductService.update_inventory(db, product_id, variant_id, payload.newStock)
    return {"success": success, "newStock": payload.newStock}
