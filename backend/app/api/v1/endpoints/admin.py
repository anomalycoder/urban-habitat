from typing import Any, Optional
from fastapi import APIRouter, Depends, Query, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import select
from backend.app.api.deps import get_db, get_current_admin
from backend.app.schemas.product import ProductFiltersSchema
from backend.app.services.seller_service import SellerService
from backend.app.services.product_service import ProductService
from backend.app.services.order_service import OrderService
from backend.app.models.user import User
from backend.app.models.product import Product
from backend.app.models.seller import SellerProfile
from backend.app.models.order import Order

router = APIRouter()


class VerifySellerRequest(BaseModel):
    approve: bool
    rejectionReason: Optional[str] = None


class CommissionUpdateRequest(BaseModel):
    commissionRate: float


class ApproveProductRequest(BaseModel):
    approve: bool
    rejectionReason: Optional[str] = None


@router.get("/sellers")
def get_admin_sellers(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
) -> Any:
    return SellerService.get_all_sellers(db)


@router.patch("/sellers/{seller_id}/verify")
def verify_seller(
    seller_id: str,
    payload: VerifySellerRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
) -> Any:
    success = SellerService.verify_seller(db, seller_id, payload.approve, payload.rejectionReason)
    return {"success": success, "isVerified": payload.approve}


@router.patch("/sellers/{seller_id}/commission")
def update_seller_commission(
    seller_id: str,
    payload: CommissionUpdateRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
) -> Any:
    success = SellerService.update_commission_rate(db, seller_id, payload.commissionRate)
    return {"success": success, "commissionRate": payload.commissionRate}


@router.get("/products")
def get_all_products_for_admin(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
) -> Any:
    filters = ProductFiltersSchema(page=1, limit=100)
    items, total = ProductService.get_products(db, filters, include_unapproved=True)
    return items


@router.patch("/products/{product_id}/approve")
def approve_product(
    product_id: str,
    payload: ApproveProductRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
) -> Any:
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product '{product_id}' not found",
        )
    product.is_approved = payload.approve
    if not payload.approve and payload.rejectionReason:
        product.rejection_reason = payload.rejectionReason
    db.commit()
    return {"success": True, "isApproved": payload.approve}


@router.get("/orders")
def get_all_orders_for_admin(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
) -> Any:
    return OrderService.get_all_orders(db)


@router.get("/analytics")
def get_platform_analytics(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
) -> Any:
    orders = db.scalars(select(Order)).all()
    sellers = db.scalars(select(SellerProfile)).all()
    products = db.scalars(select(Product)).all()

    gmv = sum(o.total_amount for o in orders)
    platform_rev = sum(o.subtotal * 0.15 for o in orders)
    pending_sellers = sum(1 for s in sellers if not s.is_verified)
    pending_products = sum(1 for p in products if not p.is_approved)

    return {
        "grossMerchandiseVolume": round(gmv, 2),
        "platformNetRevenue": round(platform_rev, 2),
        "activeSellersCount": len(sellers),
        "pendingSellerApprovalsCount": pending_sellers,
        "pendingProductApprovalsCount": pending_products,
        "totalOrdersCount": len(orders),
        "averageOrderValue": round(gmv / max(1, len(orders)), 2),
    }
