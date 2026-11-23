---
name: ecommerce-domain-engine
description: >-
  E-commerce domain engine rules: order lifecycle state machines, inventory reservation locks,
  guest-to-user cart merging, multi-vendor commission splits, dynamic discounts, and white-glove shipping logic.
---

# E-Commerce Domain Engine Architecture

## Overview
FurniView operates as a specialized luxury furniture e-commerce marketplace. The domain logic incorporates state machine transitions for high-value orders, white-glove freight logistics, guest session cart merging, and artisan multi-vendor accounting.

## Core Domain Models & Subsystems

1. **Order Lifecycle State Machine**:
   - Explicit state transitions:
     `DRAFT -> PENDING_PAYMENT -> PAID -> PROCESSING -> FREIGHT_DISPATCHED -> OUT_FOR_DELIVERY -> DELIVERED -> COMPLETED`
   - Edge states: `CANCELLED`, `REFUNDED`, `FAILED`.
   - Never allow direct status mutation without triggering side effects (e.g., transitioning to `PAID` dispatches inventory deduction and customer email; transitioning to `CANCELLED` restores reserved inventory).
   - Reference: [Order State Machine & Transition Rules](./references/order-state-machine.md)

2. **Inventory Reservation & Safety Stocks**:
   - Real-time stock reservation lock with 15-minute expiration during checkout.
   - Low-stock threshold alerts for artisans when stock drops below 3 units.
   - Reference: [Inventory Reservation & Stock Allocation Model](./references/inventory-reservation-model.md)

3. **Guest Session to Authenticated User Cart Merge**:
   - Guests can browse, customize swatches, and add furniture to an ephemeral session cart stored in `localStorage` and Redis.
   - Upon login or account creation, the guest cart merges atomically into the persistent user cart database record.
   - Reference: [Guest Cart to Account Merging Protocol](./references/cart-guest-merge-flow.md)

4. **Pricing, Taxes & Discount Calculation Engine**:
   - Order total calculation pipeline:
     `Subtotal - Valid Coupon Discount + Calculated Shipping Tier + Automated Sales Tax = Grand Total`
   - Support for promo codes (e.g. `WELCOME10`, `WHITEGLOVEFREE`).
   - Reference: [Pricing, Promotions & Tax Calculation Pipeline](./references/pricing-discount-engine.md)

5. **Multi-Vendor Artisan Marketplace Architecture**:
   - Independent vendor onboarding, catalog management, and payout calculations.
   - Platform commission deduction (e.g. 15% platform fee, 85% vendor payout) via Stripe Connect Custom/Express accounts.
   - Reference: [Multi-Vendor Marketplace & Seller Split Model](./references/multi-vendor-marketplace.md)
