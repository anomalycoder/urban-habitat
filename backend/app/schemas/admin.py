from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class CommissionRateUpdate(BaseModel):
    commissionRate: float = Field(..., ge=0.0, le=1.0)


class VerificationDecision(BaseModel):
    approve: bool
    rejectionReason: Optional[str] = None


class ProductModerationDecision(BaseModel):
    approve: bool
    rejectionReason: Optional[str] = None


class PlatformAnalyticsResponse(BaseModel):
    grossMerchandiseVolume: float
    platformNetRevenue: float
    activeSellersCount: int
    pendingSellerApprovalsCount: int
    pendingProductApprovalsCount: int
    totalOrdersCount: int
    averageOrderValue: float
