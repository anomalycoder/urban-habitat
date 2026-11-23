# Multi-Vendor Marketplace & Seller Split Model

## Architecture
FurniView empowers select boutique furniture artisans, bespoke workshops, and luxury brands to list their products on the platform while maintaining unified checkout and brand standards.

## Financial Split Pipeline
- **Platform Commission**: Configurable percentage (e.g. 15% platform commission).
- **Stripe Connect Split**:
  - The customer pays FurniView directly.
  - Upon delivery confirmation (`DELIVERED` status + 3-day inspection window), automated transfer is executed to the seller's connected Stripe account:
    ```python
    transfer_amount = int(order_item_subtotal * (1 - seller.commission_rate) * 100)
    
    stripe.Transfer.create(
        amount=transfer_amount,
        currency="usd",
        destination=seller.stripe_connected_account_id,
        transfer_group=f"ORDER_{order.id}",
    )
    ```
- **Dispute & Refund Hold**: Platform holds reserves (10%) for 30 days to cover potential customer freight damage claims or returns.
