from typing import Any, Optional
from fastapi import APIRouter, Depends, Query, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from backend.app.api.deps import get_db, get_current_user, get_current_seller
from backend.app.schemas.product import ProductCreate
from backend.app.services.seller_service import SellerService
from backend.app.services.product_service import ProductService
from backend.app.models.user import User
from backend.app.models.product import Product
from backend.app.models.seller import SellerProfile
from backend.app.core.exceptions import PermissionDeniedException, EntityNotFoundException

router = APIRouter()


class InventoryUpdateRequest(BaseModel):
    newStock: int


def _verify_seller_ownership(current_user: User, seller_id: str, db: Session) -> str:
    """Verifies that the user owns the seller profile, or is an admin."""
    if current_user.role in ["admin", "superadmin"]:
        return seller_id

    # Check seller profile
    seller = db.query(SellerProfile).filter(
        (SellerProfile.id == seller_id) | (SellerProfile.user_id == seller_id)
    ).first()

    if not seller or (seller.user_id != current_user.id and seller.id != getattr(current_user.seller_profile, "id", None)):
        raise PermissionDeniedException("Access denied: You do not have permission to access another artisan's workshop data.")
    return seller.id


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
def get_seller_orders(
    seller_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    # Security: Enforce BOLA isolation
    verified_seller_id = _verify_seller_ownership(current_user, seller_id, db)
    return SellerService.get_seller_orders(db, verified_seller_id)


@router.post("/{seller_id}/products", status_code=status.HTTP_201_CREATED)
def create_seller_product(
    seller_id: str,
    product_in: ProductCreate,
    db: Session = Depends(get_db),
    current_seller: User = Depends(get_current_seller),
) -> Any:
    # Security: Enforce BOLA isolation
    verified_seller_id = _verify_seller_ownership(current_seller, seller_id, db)
    return ProductService.create_product(db, verified_seller_id, product_in)


@router.patch("/products/{product_id}/variants/{variant_id}/inventory")
def update_product_inventory(
    product_id: str,
    variant_id: str,
    payload: InventoryUpdateRequest,
    db: Session = Depends(get_db),
    current_seller: User = Depends(get_current_seller),
) -> Any:
    # Security: Verify that the product belongs to this seller
    product = db.get(Product, product_id)
    if not product:
        raise EntityNotFoundException("Product", product_id)

    if current_seller.role not in ["admin", "superadmin"]:
        seller_profile_id = getattr(current_seller.seller_profile, "id", None)
        if product.seller_id != seller_profile_id:
            raise PermissionDeniedException("Access denied: You cannot alter inventory for another artisan's piece.")

    success = ProductService.update_inventory(db, product_id, variant_id, payload.newStock)
    return {"success": success, "newStock": payload.newStock}
