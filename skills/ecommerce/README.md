# E-Commerce Domain Reference Library

## Associated Agent Skill
- Location: `.agents/skills/ecommerce-domain-engine/`
- Skill Name: `ecommerce-domain-engine`

## Purpose & When to Use
Use when implementing e-commerce business logic: shopping cart lifecycle, order state machine transitions, inventory reservation, multi-vendor splits, and discount logic.

## Key Principles & Best Practices
1. **Immutable Order State Machine**: Guard all order transitions (`DRAFT -> PENDING_PAYMENT -> PAID -> PROCESSING -> FREIGHT_DISPATCHED -> OUT_FOR_DELIVERY -> DELIVERED`).
2. **15-Minute Reservation Expiry**: Prevent inventory lockup from abandoned carts.
3. **Guest Cart Merge**: Seamlessly reconcile unauthenticated client items with database user cart upon login.

## References & Deep Dives
- [Order State Machine & Transition Rules](../../.agents/skills/ecommerce-domain-engine/references/order-state-machine.md)
- [Inventory Reservation & Stock Allocation Model](../../.agents/skills/ecommerce-domain-engine/references/inventory-reservation-model.md)
- [Guest Cart to Account Merging Protocol](../../.agents/skills/ecommerce-domain-engine/references/cart-guest-merge-flow.md)
- [Pricing, Promotions & Tax Calculation Pipeline](../../.agents/skills/ecommerce-domain-engine/references/pricing-discount-engine.md)
- [Multi-Vendor Marketplace & Seller Split Model](../../.agents/skills/ecommerce-domain-engine/references/multi-vendor-marketplace.md)
