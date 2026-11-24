from typing import Optional, Dict, Any
from pydantic import BaseModel


class PaymentIntentCreate(BaseModel):
    orderId: str
    amount: float
    currency: str = "usd"
    idempotencyKey: Optional[str] = None


class PaymentIntentResponse(BaseModel):
    clientSecret: str
    paymentIntentId: str
    status: str
    amount: float
    currency: str


class WebhookPayload(BaseModel):
    id: str
    type: str
    data: Dict[str, Any]
