import hashlib
import hmac
import json
import uuid
from typing import Any, Optional
from fastapi import APIRouter, Depends, Request, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from backend.app.api.deps import get_db, get_optional_current_user
from backend.app.schemas.payment import PaymentIntentCreate
from backend.app.models.payment import PaymentTransaction
from backend.app.models.order import Order
from backend.app.models.user import User
from backend.app.core.config import settings
from backend.app.core.exceptions import PermissionDeniedException

router = APIRouter()


def _verify_stripe_signature(payload_body: bytes, sig_header: Optional[str], secret: str) -> bool:
    if not sig_header:
        return False
    parts: dict[str, str] = {}
    for item in sig_header.split(","):
        if "=" in item:
            k, v = item.strip().split("=", 1)
            parts[k] = v
    timestamp = parts.get("t")
    signature = parts.get("v1")
    if not timestamp or not signature:
        return False
    signed_payload = f"{timestamp}.{payload_body.decode('utf-8')}".encode("utf-8")
    expected_sig = hmac.new(secret.encode("utf-8"), signed_payload, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected_sig, signature)


@router.post("/create-intent")
def create_payment_intent(
    payload: PaymentIntentCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    order = db.get(Order, payload.orderId)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order '{payload.orderId}' not found",
        )

    if order.user_id:
        if not current_user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Authentication required to initiate payment for this order.",
            )
        if current_user.role not in ["admin", "superadmin"] and order.user_id != current_user.id:
            raise PermissionDeniedException("Access denied to order payment.")

    # Idempotency check
    if payload.idempotencyKey:
        existing_tx = db.scalars(
            select(PaymentTransaction).where(
                PaymentTransaction.idempotency_key == payload.idempotencyKey
            )
        ).first()
        if existing_tx:
            return {
                "clientSecret": f"{existing_tx.provider_transaction_id}_secret_idempotent",
                "paymentIntentId": existing_tx.provider_transaction_id,
                "status": existing_tx.status,
                "amount": existing_tx.amount,
                "currency": existing_tx.currency,
            }

    # Authoritative server-side amount (never trust client-supplied payload.amount)
    authoritative_amount = round(float(order.total_amount), 2)
    intent_id = f"pi_{uuid.uuid4().hex[:20]}"
    client_secret = f"{intent_id}_secret_{uuid.uuid4().hex[:20]}"

    tx = PaymentTransaction(
        order_id=order.id,
        amount=authoritative_amount,
        currency=payload.currency.upper(),
        provider="stripe",
        provider_transaction_id=intent_id,
        payment_method_type="card",
        status="requires_payment_method",
        idempotency_key=payload.idempotencyKey or str(uuid.uuid4()),
    )
    db.add(tx)
    order.stripe_payment_intent_id = intent_id
    db.commit()

    return {
        "clientSecret": client_secret,
        "paymentIntentId": intent_id,
        "status": "requires_payment_method",
        "amount": authoritative_amount,
        "currency": payload.currency.upper(),
    }


@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db),
) -> Any:
    sig_header = request.headers.get("stripe-signature")
    payload_body = await request.body()

    # Always enforce Stripe-Signature verification in production, or whenever a signature header is supplied
    if settings.ENVIRONMENT.lower() == "production" or sig_header is not None:
        if not _verify_stripe_signature(payload_body, sig_header, settings.STRIPE_WEBHOOK_SECRET):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Stripe webhook signature.",
            )

    try:
        event = json.loads(payload_body.decode("utf-8")) if payload_body else {}
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Malformed webhook JSON.")

    event_type = event.get("type", "payment_intent.succeeded")
    intent_obj = event.get("data", {}).get("object", {})
    intent_id = intent_obj.get("id")

    if intent_id:
        tx = db.scalars(
            select(PaymentTransaction).where(
                PaymentTransaction.provider_transaction_id == intent_id
            )
        ).first()
        if tx:
            # Idempotent transition: skip if already finalized
            if event_type == "payment_intent.succeeded" and tx.status != "succeeded":
                tx.status = "succeeded"
                order = db.get(Order, tx.order_id)
                if order and order.status == "pending_payment":
                    order.status = "paid"
                db.commit()
            elif event_type == "payment_intent.payment_failed" and tx.status not in ("succeeded", "failed"):
                tx.status = "failed"
                db.commit()

    return {"received": True, "event": event_type}
