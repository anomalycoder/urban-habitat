# PCI-DSS Compliance & Stripe Security Standards

## SAQ-A Compliance Rules
FurniView operates under Payment Card Industry Data Security Standard (PCI-DSS) **Self-Assessment Questionnaire A (SAQ-A)**.

1. **Cardholder Data Isolation**:
   - Cardholder Primary Account Number (PAN), expiration dates, and CVVs must NEVER enter FurniView code, server memory, logs, database tables, or analytics events.
   - All payment elements must be rendered using `@stripe/react-stripe-js` `<PaymentElement />` or `<CardElement />`.

2. **Idempotency Keys**:
   - Every payment charge or intent confirmation must send an `Idempotency-Key` header generated on the client or order submission to prevent duplicate charges caused by network timeouts or impatient double-clicks.

3. **Stripe Webhook Signature Verification**:
   - Always verify the raw request byte body with `stripe.Webhook.construct_event(...)` using `STRIPE_WEBHOOK_SECRET`.
   - Never use pre-parsed JSON for signature validation, as whitespace differences break HMAC cryptographic verification.
