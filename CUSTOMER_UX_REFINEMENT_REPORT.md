# FurniView — Customer UX Refinement Report

## 1. Scope & Design System Consistency

Redesigned FurniView's customer-facing Wishlist, Shopping Bag Drawer, Full Shopping Bag Page, Unified Authentication & Login Page, Customer Profile Dropdown, My Account & Order History, and Footer while adhering to existing brand design tokens (`#FFFFFF` canvas, `#F8F7F4` off-white surfaces, `#191919` charcoal typography, `#B87954` terracotta accent, `Cinzel` serif headings, `Plus Jakarta Sans` UI text, and `Manrope` body copy).

---

## 2. Components Redesigned & Created

### Shared Media & Pricing Components
- **`SafeImage`** (`src/components/ui/SafeImage.tsx`): Replaced fragile raw `<img>` tags across cart, wishlist, order history, account header, and auth views with centralized loading shimmer, lazy loading, and deterministic fallback (`/product-sofa-1.jpg` / `/product-chair-1.jpg`) handling so broken-image icons never appear.
- **`PriceSummary`** (`src/features/cart/PriceSummary.tsx`): Unified monetary breakdown component displaying subtotal, discounts, shipping, estimated tax, and total with explicit messaging where shipping or tax is confirmed at checkout.
- **`PaymentMethodLogos`** (`src/components/ui/PaymentMethodLogos.tsx`): Replaced text-only payment labels with crisp inline SVG vector tiles for Apple Pay, Google Pay, Visa, Mastercard, American Express, and Stripe.

### Wishlist Collection Experience
- **`WishlistPage`** (`src/features/wishlist/WishlistPage.tsx`): Curated collection page (`"Your Saved Pieces"`, `"A collection of pieces you've fallen for."`, saved piece count, and modal-confirmed `"Clear Collection"` action). Works seamlessly for guests (`localStorage`) without forcing login when saving pieces, and syncs to backend `POST /api/v1/wishlist/sync` upon sign-in.
- **`WishlistProductCard`** (`src/features/wishlist/WishlistProductCard.tsx`): Consistent `4:5` aspect-ratio product card showing product photo, title, artisan studio name, variant finish swatch selector, live stock availability status, single-click heart removal, and stock-aware `"Add to Bag"`.
- **`EmptyWishlist`** (`src/features/wishlist/EmptyWishlist.tsx`): Editorial two-column empty state (`"A space for pieces you love."`, `"Save your favourite furniture and return whenever you're ready to make it yours."`, `"Explore Furniture"` CTA, and curated photography).

### Shopping Bag Drawer & Full Shopping Bag Page
- **`CartDrawer`** (`src/features/cart/CartDrawer.tsx`): Compact slide-over drawer displaying item count, complimentary freight threshold progress note, `CartItem` rows, `CartSummary` with both `"View Bag"` and prominent `"Proceed to Checkout"` actions.
- **`CartPage`** (`src/features/cart/CartPage.tsx`): Full desktop 12-column shopping bag view (`8` cols item rows / `4` cols sticky Order Summary) stacking cleanly on mobile without horizontal scrolling.
- **`CartItem`** (`src/features/cart/CartItem.tsx`): Displays product thumbnail, name, finish swatch, dimensions (in full bag view), unit/line total, stock-bounded `-`/`+` quantity controls, low-stock and out-of-stock indicators, and removal action.
- **`CartSummary`** (`src/features/cart/CartSummary.tsx`): Includes promo code application (`ARCHITECT10`, `WELCOME10`, `FURNIVIEW15`), breakdown via `PriceSummary`, and checkout navigation.
- **`EmptyCart`** (`src/features/cart/EmptyCart.tsx`): Restrained empty state (`"Your next favourite piece awaits."`, `"Explore thoughtfully selected furniture for every corner of your home."`, subtle thumbnail, `"Explore the Collection"` primary CTA, and `"Discover New Arrivals"` link).

### Unified Login, Registration & Account Menu
- **`AuthPage`** (`src/features/auth/AuthPage.tsx`) & **`AuthForm`** (`src/features/auth/AuthForm.tsx`): Split-screen architectural login/registration page (`"Welcome back."`, `"Sign in to continue exploring your collection."`) supporting customer, seller, and admin sign-in through a single unified backend-authenticated flow without redirecting guests during browsing/wishlist/checkout. Supports show/hide password, strength validation, password match checks, duplicate-email/invalid-credential errors, forgot/reset password flow, and expired-session notices.
- **`ProfileDropdown`** (`src/components/layout/ProfileDropdown.tsx`): Customer-focused account menu replacing the confusing multi-persona role switcher. Displays customer avatar/initials, name, email, and links to `My Account`, `My Orders`, `My Wishlist`, `Delivery Addresses`, `Account Settings`, and `Sign Out` (plus authorized studio/admin links only when the signed-in user actually holds that role).

### My Account, Orders & Shipment Timeline
- **`AccountHeader`** (`src/features/account/AccountHeader.tsx`): Displays avatar/initials, name, email, verified-email badge (only when `isVerified` is true), orders placed, and saved pieces count.
- **`AccountNavigation`** (`src/features/account/AccountNavigation.tsx`): Desktop sidebar and mobile horizontal tab navigation across `Orders & Tracking`, `Wishlist`, `Delivery Addresses`, `Account Details`, and `Security Settings`.
- **`OrderCard`** (`src/features/account/OrderCard.tsx`) & **`ShipmentTimeline`** (`src/features/account/ShipmentTimeline.tsx`): Displays order ID, date, status badge with text + icon (not color alone), item thumbnails/variants/quantities, payment status, freight tracking modal with a 6-step milestone timeline accurately reflecting real order state (`pending_payment` → `paid` → `processing` → `freight_dispatched` → `out_for_delivery` → `delivered`), invoice JSON download, and confirmation modals for eligible cancellations and return requests.

### Footer Updates
- Removed the 4-item service strip and newsletter email form per updated requirements.
- Added studio contact details (`+1 (415) 890-4200`, hours, address), a clearly separated `"Partner Seller Portal"` action link, SVG `PaymentMethodLogos` under `"Guaranteed Safe Checkout"`, and interactive legal modals (`Privacy Policy`, `Terms of Service`, `Freight Guide`, `Accessibility`).

---

## 3. Responsive & Accessibility Improvements

- **Viewport Coverage**: Tested in JSDOM across `375px`, `430px`, `768px`, `1024px`, `1440px`, and `1920px` in `src/test/responsive_viewports.test.tsx`.
- **Mobile Navigation**: Replaced inline mobile search `<input>` with `SearchModal` trigger (`< 768px`) and added horizontal compact account tabs (`AccountNavigation`) to eliminate overflow and cramped controls.
- **Destructive Action Confirmation**: Added `Modal` confirmation dialogs before clearing the wishlist, cancelling an order, or requesting a return.
- **Non-Color Status Indicators**: Combined icons + explicit text labels on order badges, stock warnings, form validation alerts, and timeline steps.

---

## 4. Broken Asset Fixes

- Identified HTTP `404` broken thumbnails in historical `furniview.db` `order_items` (`photo-1580481077190-73614591e80d` and incomplete `photo-1595428774223`) and `backend/app/database/seed.py`.
- Updated `seed.py` and repaired existing `furniview.db` rows to use valid local `/product-sofa-1.jpg`, `/product-table-1.jpg`, `/product-chair-1.jpg`, and `/product-credenza-1.jpg` assets.
- Added defensive server-side thumbnail resolution in `OrderService._resolve_thumbnail` alongside client-side `SafeImage` fallbacks.
