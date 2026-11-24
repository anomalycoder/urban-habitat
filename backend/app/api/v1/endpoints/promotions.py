from typing import Any, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import select
from backend.app.api.deps import get_db
from backend.app.models.promotion import Coupon
from backend.app.core.exceptions import BadRequestException

router = APIRouter()


class CouponValidateRequest(BaseModel):
    code: str
    subtotal: float


@router.post("/validate-coupon")
def validate_coupon(
    payload: CouponValidateRequest,
    db: Session = Depends(get_db),
) -> Any:
    code_clean = payload.code.strip().upper()
    coupon = db.scalars(select(Coupon).where(Coupon.code == code_clean, Coupon.is_active == True)).first()
    if not coupon:
        raise BadRequestException(f"Coupon code '{payload.code}' is invalid or does not exist.")

    now = datetime.now(timezone.utc)
    if coupon.valid_until and coupon.valid_until.replace(tzinfo=timezone.utc) < now:
        raise BadRequestException(f"Coupon code '{payload.code}' has expired.")

    if payload.subtotal < coupon.min_spend:
        raise BadRequestException(
            f"Coupon '{payload.code}' requires a minimum spend of ${coupon.min_spend:.2f} (Current: ${payload.subtotal:.2f})."
        )

    if coupon.max_uses and coupon.used_count >= coupon.max_uses:
        raise BadRequestException(f"Coupon '{payload.code}' has reached its maximum redemptions.")

    if coupon.discount_type == "percentage":
        discount = round(payload.subtotal * (coupon.discount_value / 100.0), 2)
    else:
        discount = min(payload.subtotal, coupon.discount_value)

    return {
        "valid": True,
        "code": coupon.code,
        "discountType": coupon.discount_type,
        "discountValue": coupon.discount_value,
        "discountAmount": discount,
        "message": f"Applied {coupon.discount_value}% discount" if coupon.discount_type == "percentage" else f"Applied ${coupon.discount_value:.2f} discount",
    }


@router.get("/active")
def get_active_promotions(db: Session = Depends(get_db)) -> Any:
    coupons = db.scalars(select(Coupon).where(Coupon.is_active == True)).all()
    return [
        {
            "code": c.code,
            "discountType": c.discount_type,
            "discountValue": c.discount_value,
            "minSpend": c.min_spend,
        }
        for c in coupons
    ]
