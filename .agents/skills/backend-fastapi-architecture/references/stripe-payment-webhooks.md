# Stripe Payments & Webhook Integration

## 1. Creating a PaymentIntent
```python
import stripe
from app.core.config import settings

stripe.api_key = settings.STRIPE_SECRET_KEY

async def create_checkout_payment_intent(order_id: str, amount_cents: int, currency: str = "usd", customer_email: str = None) -> dict:
    intent = stripe.PaymentIntent.create(
        amount=amount_cents,
        currency=currency,
        metadata={"order_id": order_id},
        receipt_email=customer_email,
        automatic_payment_methods={"enabled": True},
    )
    return {
        "client_secret": intent.client_secret,
        "payment_intent_id": intent.id,
    }
```

## 2. Webhook Signature Verification & Idempotent Processing
```python
from fastapi import APIRouter, Request, HTTPException, status, Header
import stripe
from app.core.config import settings
from app.services.order_service import OrderService

router = APIRouter()

@router.post("/webhook")
async def stripe_webhook(request: Request, stripe_signature: str = Header(None, alias="Stripe-Signature")):
    payload = await request.body()

    try:
        event = stripe.Webhook.construct_event(
            payload, stripe_signature, settings.STRIPE_WEBHOOK_SECRET
        )
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid payload")
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid signature")

    # Idempotent Event Handling
    if event["type"] == "payment_intent.succeeded":
        payment_intent = event["data"]["object"]
        order_id = payment_intent["metadata"].get("order_id")
        if order_id:
            await OrderService.mark_order_paid(
                order_id=order_id,
                transaction_id=payment_intent["id"],
                amount_paid=payment_intent["amount_received"],
            )

    return {"status": "success"}
```
