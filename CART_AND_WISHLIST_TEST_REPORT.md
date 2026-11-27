# FurniView — Cart & Wishlist Test Report

## 1. Functional Implementation Overview

- **Backend Cart API (`backend/app/api/v1/endpoints/cart.py`)**:
  - Backed by `Cart` and `CartItem` SQLAlchemy models in `backend/app/models/cart.py`.
  - Supports authenticated users (`get_optional_current_user`) and guest sessions (`X-Guest-Session` header), plus `POST /api/v1/cart/sync` to merge guest items on login without losing quantities.
  - Calculates `subtotal`, `discountAmount` (against active `Coupon` rules), `shippingFee` (`OrderService.calculate_shipping`), `taxAmount` (`8.25%`), and `totalAmount` exclusively from authoritative database prices and `stock_quantity - reserved_quantity` inventory checks.
  - Rejects quantity updates exceeding live stock with `409 Conflict` (`InsufficientInventoryException`).

- **Backend Wishlist API (`backend/app/api/v1/endpoints/wishlist.py`)**:
  - Backed by `Wishlist` and `WishlistItem` models, requiring authenticated session (`Depends(get_current_user)` -> `401` when unauthenticated).
  - Prevents duplicate product additions idempotently, supports `POST /api/v1/wishlist/sync` after login to persist guest saved pieces, and hydrates full live `ProductResponse` metadata (pricing, variants, stock, non-broken image URLs).

- **Frontend Stores & Views**:
  - `src/stores/cartStore.ts`: Persists guest cart state locally, reconciles authoritative server totals (`serverSummary`) when API calls resolve, caps quantities against `availableStock`, and syncs after login.
  - `src/stores/wishlistStore.ts`: Supports friction-free guest browsing and saving without forcing login, prevents duplicates, and synchronizes with `/api/v1/wishlist` on sign-in and mutations.
  - `src/features/cart/CartDrawer.tsx` & `src/features/cart/CartPage.tsx`: Provide both compact slide-over bag drawer (with `"View Bag"` & `"Proceed to Checkout"`) and dedicated full shopping bag page.
  - `src/features/wishlist/WishlistPage.tsx`: Provides curated grid (`WishlistProductCard`) and editorial empty state (`EmptyWishlist`).

---

## 2. Automated Verification Summary

### Backend Integration Tests (`python -m pytest backend/tests -v`)
- **Result**: `40 passed` in `3.49s` (isolated test database `test_furniview.db` via `backend/tests/conftest.py`).
- Key test coverage:
  - `test_wishlist_requires_authentication_and_persists_without_duplicates`: Verified `401` on unauthenticated `/api/v1/wishlist`, idempotent deduplication, guest-to-user sync merge (`POST /api/v1/wishlist/sync`), and deletion.
  - `test_cart_authoritative_pricing_stock_validation_and_sync`: Verified database-authoritative `$1,290.0` pricing, `$179.0` Room of Choice shipping fee below threshold, `409` stock overflow rejection (`qty: 999`), and complimentary freight (`$0.0`) upon reaching `$2,580.0` (`>= $2,500`).
  - `test_orders_me_requires_auth_and_resolves_valid_thumbnails`: Verified `401` guard on `/api/v1/orders/me` and repaired thumbnail URL resolution.
  - `test_public_registration_blocks_admin_privilege_escalation`: Verified `403` rejection when attempting `role: "admin"` during registration.
  - Existing suites (`test_auth.py`, `test_concurrency_overselling.py`, `test_orders.py`, `test_products.py`, `test_promotions.py`, `test_sellers_admin.py`): All passed.

### Frontend TypeScript, Unit & Responsive Tests
- **TypeScript (`npx tsc --noEmit`)**: Passed with `0` errors.
- **Vitest (`npm test`)**: **7 test files passed, 56 tests passed** (`8.68s`):
  - `src/test/cart.test.tsx` (`5` tests): Cart addition, duplicate variant increment, removal at `qty: 0`, promo code `WELCOME10`, complimentary freight threshold.
  - `src/test/checkout.test.tsx` (`5` tests): Product filtering, search, order creation, inventory updates, seller approval.
  - `src/test/auth_wishlist.test.tsx` (`8` tests): Unauthenticated initialization, login role hydration, logout, session expiration, wishlist add/remove/cart transfer, `ProductCard` metadata.
  - `src/test/components.test.tsx` (`6` tests): UI primitive components and `DimensionViewer`.
  - `src/test/responsive_viewports.test.tsx` (`18` tests): Verified `Header`, `ProductCard`, and `CartDrawer` across `375px`, `430px`, `768px`, `1024px`, `1440px`, and `1920px`.
  - `src/test/landing_refinement.test.tsx` (`7` tests): Header admin removal, MegaMenu image fix, Hero slide controls, craftsmanship imagery, Footer contact details + separate seller portal link + SVG payment logos, `/admin` unified login routing.
  - `src/test/ux_redesign.test.tsx` (`7` tests): Guest wishlist without forced login, `EmptyWishlist`, `EmptyCart`, `CartDrawer`, `CartPage` quantity increments, `AuthForm` validation/toggle/admin role routing, `ProfileDropdown` customer menu, `ShipmentTimeline` milestone accuracy, `OrderCard` cancellation confirmation modal.
- **Production Build (`npm run build`)**: Passed (`tsc && vite build`, built in `4.42s`).
