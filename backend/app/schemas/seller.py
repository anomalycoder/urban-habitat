from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field


class SellerProfileBase(BaseModel):
    business_name: str
    artisan_story: str
    workshop_location: str
    established_year: int = 2010
    commission_rate: float = Field(0.15, ge=0.0, le=1.0)


class SellerProfileCreate(SellerProfileBase):
    slug: Optional[str] = None


class SellerProfileUpdate(BaseModel):
    business_name: Optional[str] = None
    artisan_story: Optional[str] = None
    workshop_location: Optional[str] = None
    established_year: Optional[int] = None
    commission_rate: Optional[float] = None
    payout_status: Optional[str] = None


class SellerProfileResponse(SellerProfileBase):
    id: str
    user_id: str
    slug: str
    is_verified: bool
    payout_status: str
    active_products_count: int = 0
    total_orders_count: int = 0
    total_revenue: float = 0.0
    average_rating: float = 5.0
    created_at: datetime
    model_config = {"from_attributes": True}


class SellerVerificationRequest(BaseModel):
    business_registration_number: Optional[str] = None
    tax_id: Optional[str] = None
    proof_of_workshop_url: Optional[str] = None
    insurance_certificate_url: Optional[str] = None


class SellerVerificationResponse(SellerVerificationRequest):
    id: str
    seller_id: str
    status: str
    rejection_reason: Optional[str] = None
    reviewed_at: Optional[str] = None
    created_at: datetime
    model_config = {"from_attributes": True}


class SellerPayoutResponse(BaseModel):
    id: str
    seller_id: str
    order_id: str
    gross_amount: float
    commission_amount: float
    net_payout_amount: float
    status: str
    created_at: datetime
    model_config = {"from_attributes": True}
