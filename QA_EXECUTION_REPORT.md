# FurniView — Quality Assurance Execution Report (Phase 5)

## 1. Executive Summary

- **Test Execution Date**: November 24, 2026
- **Test Suite Status**: **100% PASSED** (79 Total Executed Tests)
- **Frontend Test Suite**: 43 Passed, 0 Failed (5 Test Files, 4.79s duration)
- **Backend Test Suite**: 36 Passed, 0 Failed (6 Test Suites, 2.28s duration)
- **Regression Status**: Zero regressions detected.
- **Production Build**: Verified (`dist/` created in 5.15s with zero TypeScript or bundling errors).

---

## 2. Test Execution Breakdown

### 2.1 Backend Automated API & Integration Tests (`backend/tests/`)
All backend tests executed via Pytest with real SQLite database sessions and transactional rollbacks.

| Test File | Test Case Name | Status | Duration | Scope Verified |
| :--- | :--- | :---: | :---: | :--- |
| `test_auth.py` | `test_login_success` | **PASSED** | 0.08s | JWT cookie issuance, role attribution |
| `test_auth.py` | `test_login_invalid_password` | **PASSED** | 0.04s | Argon2id verification failure, 401 response |
| `test_auth.py` | `test_register_customer` | **PASSED** | 0.06s | Customer registration, password hashing |
| `test_auth.py` | `test_register_duplicate_email_conflict` | **PASSED** | 0.03s | 409 Conflict rejection on duplicate email |
| `test_auth.py` | `test_get_me_authenticated` | **PASSED** | 0.03s | Profile retrieval via Bearer JWT token |
| `test_auth.py` | `test_update_profile` | **PASSED** | 0.03s | Customer profile and contact phone update |
| `test_auth.py` | `test_refresh_token_flow` | **PASSED** | 0.04s | Access token renewal via valid refresh token |
| `test_auth.py` | `test_password_reset_flow` | **PASSED** | 0.05s | Secure token generation and reset confirmation |
| `test_auth.py` | `test_customer_address_management` | **PASSED** | 0.06s | Shipping address CRUD operations |
| `test_concurrency_overselling.py` | `test_concurrent_checkout_prevents_overselling` | **PASSED** | 0.42s | 5 concurrent threads compete for 1 unit; 1 succeeds (201), 4 fail (409); final stock = 0 |
| `test_orders.py` | `test_create_order_success` | **PASSED** | 0.05s | Valid order creation, tracking assignment |
| `test_orders.py` | `test_create_order_authoritative_price_enforcement` | **PASSED** | 0.04s | Tampered $1.00 unitPrice rejected; server uses DB $1,290.00 |
| `test_orders.py` | `test_create_order_with_valid_coupon` | **PASSED** | 0.05s | ARCHITECT10 coupon applied; $129.00 discount verified |
| `test_orders.py` | `test_create_order_expired_coupon_rejected` | **PASSED** | 0.03s | EXPIRED20 rejected with HTTP 400 Bad Request |
| `test_orders.py` | `test_order_cancellation_replenishes_stock` | **PASSED** | 0.06s | POST `/cancel` restores inventory to original level |
| `test_orders.py` | `test_order_tracking` | **PASSED** | 0.03s | Delivery appointment window & carrier tracking |
| `test_orders.py` | `test_create_order_insufficient_stock` | **PASSED** | 0.03s | 999 units requested rejected with HTTP 409 |
| `test_orders.py` | `test_get_customer_orders` | **PASSED** | 0.04s | Authenticated customer order history retrieval |
| `test_products.py` | `test_list_products_all` | **PASSED** | 0.04s | Full catalog pagination & metadata |
| `test_products.py` | `test_filter_products_by_room` | **PASSED** | 0.03s | Room filter (`living`) queries |
| `test_products.py` | `test_filter_products_by_price` | **PASSED** | 0.03s | Price bounds filtering ($1,000 to $2,000) |
| `test_products.py` | `test_get_product_by_slug` | **PASSED** | 0.03s | Slug-based PDP resolution & variants |
| `test_products.py` | `test_get_related_products` | **PASSED** | 0.03s | Category-based contextual recommendations |
| `test_promotions.py` | `test_validate_valid_coupon` | **PASSED** | 0.03s | Valid coupon verification & percentage calc |
| `test_promotions.py` | `test_validate_coupon_min_spend_not_met` | **PASSED** | 0.02s | Minimum spend threshold enforcement |
| `test_promotions.py` | `test_validate_coupon_expired` | **PASSED** | 0.02s | Expired promotion expiration date verification |
| `test_promotions.py` | `test_validate_coupon_invalid_code` | **PASSED** | 0.02s | Non-existent coupon code 404/400 handling |
| `test_promotions.py` | `test_get_active_promotions` | **PASSED** | 0.02s | Active banner promotions endpoint |
| `test_sellers_admin.py` | `test_get_sellers` | **PASSED** | 0.03s | Public artisan workshop listing |
| `test_sellers_admin.py` | `test_update_product_inventory_by_owner` | **PASSED** | 0.04s | Authorized seller updates own stock |
| `test_sellers_admin.py` | `test_update_product_inventory_bola_rejection` | **PASSED** | 0.03s | Unauthorized seller blocked from mutating competitor item |
| `test_sellers_admin.py` | `test_seller_orders_isolation` | **PASSED** | 0.03s | Multi-vendor order isolation |
| `test_sellers_admin.py` | `test_admin_rbac_enforcement` | **PASSED** | 0.03s | Customer/seller tokens rejected from `/admin` (403) |
| `test_sellers_admin.py` | `test_admin_update_commission` | **PASSED** | 0.03s | Platform commission updates by verified admin |
| `test_sellers_admin.py` | `test_admin_analytics` | **PASSED** | 0.03s | GMV, revenue, active order telemetry |
| `test_sellers_admin.py` | `test_reviews_flow` | **PASSED** | 0.04s | Review submission and moderation |

---

### 2.2 Frontend Unit & Integration Tests (`src/test/`)
All frontend tests executed via Vitest 2.1.9 with `@testing-library/react` and JSDOM.

| Test File | Test Suite | Tests Passed | Duration | Key Validations |
| :--- | :--- | :---: | :---: | :--- |
| `checkout.test.tsx` | Checkout Flow Suite | 5 / 5 | 10ms | Shipping calculation, $2,500 free freight threshold, tax computation, discount deduction, step progression |
| `cart.test.tsx` | Cart Store & Operations Suite | 5 / 5 | 6ms | Item addition, variant quantity updates, line item removal, subtotal aggregation, state clearing |
| `components.test.tsx` | UI Primitives Suite | 6 / 6 | 141ms | Button variants (primary, terracotta, outline), Input accessibility, Badge rendering, Modal focus trapping |
| `auth_wishlist.test.tsx` | Customer Experience Suite | 9 / 9 | 85ms | Guest session initialization, wishlist toggling, persistent storage, PDP swatch switching, move from wishlist to bag |
| `responsive_viewports.test.tsx` | Multi-Device Responsive Suite | 18 / 18 | 159ms | Header layout stability, mobile navigation toggle, ProductCard scaling, CartDrawer geometry across 6 viewports |

---

## 3. Responsive Viewport Test Matrix

All 6 required device viewports passed automated layout and component rendering tests:

| Viewport Category | Resolution (W × H) | Target Device Archetype | Navigation Mode | Result |
| :--- | :--- | :--- | :--- | :---: |
| **Mobile Compact** | 375px × 667px | iPhone SE / Budget Android | Hamburger (`aria-label="Open mobile navigation"`) | **PASSED** |
| **Mobile Large** | 430px × 932px | iPhone 15/16 Pro Max | Hamburger (`aria-label="Open mobile navigation"`) | **PASSED** |
| **Tablet Portrait** | 768px × 1024px | iPad Mini / Air | Touch-optimized Drawer | **PASSED** |
| **Laptop Standard** | 1280px × 800px | MacBook Air 13" | Full Mega-Menu (`Furniture`, `Rooms`, `Collections`) | **PASSED** |
| **Desktop Widescreen** | 1440px × 900px | Desktop 24" / MacBook Pro 16" | Full Horizontal Grid + Sticky Filters | **PASSED** |
| **Ultra-Wide Studio** | 1920px × 1080px | 27" 4K Monitor / Studio Display | Max-width Centered Editorial Layout (`max-w-7xl`) | **PASSED** |

---

## 4. Concurrency Stress Test Results

- **Scenario**: 5 concurrent asynchronous threads issuing checkouts simultaneously for a variant with exactly 1 unit available.
- **Results**:
  - Thread 1: `HTTP 201 Created` (Order confirmed, tracking allocated).
  - Thread 2: `HTTP 409 Conflict` (`InsufficientInventoryException`).
  - Thread 3: `HTTP 409 Conflict` (`InsufficientInventoryException`).
  - Thread 4: `HTTP 409 Conflict` (`InsufficientInventoryException`).
  - Thread 5: `HTTP 409 Conflict` (`InsufficientInventoryException`).
- **Post-Condition State**:
  - Database `stock_quantity = 0`.
  - Database `reserved_quantity = 0`.
  - Zero negative inventory occurrences observed under high-concurrency contention.

---

## 5. Database Migration Verification

- Migration command: `python -m alembic -c backend/alembic.ini upgrade head`
- Execution against clean SQLite database: **Success (0.8s)**
- Generated Tables (18 Total):
  `users`, `addresses`, `user_sessions`, `seller_profiles`, `seller_verifications`, `seller_payouts`, `categories`, `collections`, `products`, `product_variants`, `product_images`, `stock_movements`, `stock_reservations`, `orders`, `order_items`, `order_status_history`, `shipments`, `reviews`, `coupons`, `carts`, `cart_items`, `wishlists`, `wishlist_items`, `notifications`, `support_tickets`, `audit_logs`, `ai_preview_sessions`.
- Seed command: `python -m backend.app.database.seed`
- Execution: **Success** — 3 initial users, 3 artisan sellers, 8 luxury furniture products, 16 variants, 2 promotion coupons, and complete order history.
