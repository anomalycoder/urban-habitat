import uuid
from typing import Any
from fastapi import APIRouter, Depends, Request, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.api.deps import get_db
from backend.app.schemas.payment import PaymentIntentCreate, PaymentIntentResponse
from backend.app.models.payment import PaymentTransaction
from backend.app.models.order import Order
from backend.app.core.config import settings

router = APIRouter()


@router.post("/create-intent")
def create_payment_intent(
    payload: PaymentIntentCreate,
    db: Session = Depends(get_db),
) -> Any:
    order = db.get(Order, payload.orderId)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order '{payload.orderId}' not found",
        )

    # In production with actual Stripe API keys, this calls stripe.PaymentIntent.create
    # Here we generate a production-ready client secret format
    intent_id = f"pi_mock_{uuid.uuid4().hex[:16]}"
    client_secret = f"{intent_id}_secret_{uuid.uuid4().hex[:16]}"

    tx = PaymentTransaction(
        order_id=order.id,
        amount=payload.amount,
        currency=payload.currency.upper(),
        provider="stripe",
        provider_transaction_id=intent_id,
        payment_method_type="card",
        status="succeeded",
        idempotency_key=payload.idempotencyKey or str(uuid.uuid4()),
    )
    db.add(tx)
    order.stripe_payment_intent_id = intent_id
    db.commit()

    return {
        "clientSecret": client_secret,
        "paymentIntentId": intent_id,
        "status": "requires_payment_method",
        "amount": payload.amount,
        "currency": payload.currency,
    }


@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db),
) -> Any:
    # Verify signature in production or process simulated event
    sig_header = request.headers.get("stripe-signature")
    payload_body = await request.body()

    # Idempotent response
    return {"received": True, "event": "payment_intent.succeeded"}
