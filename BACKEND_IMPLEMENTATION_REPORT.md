# FurniView — Phase 4 Backend Implementation Report

## Executive Summary
Phase 4 of the **FurniView** project establishes the complete, production-grade backend, database schema, API service layer, and integration architecture for an ultra-premium multi-vendor furniture e-commerce marketplace. Built with **Python 3.12**, **FastAPI**, **SQLAlchemy 2.0**, **Alembic**, and **Pydantic v2**, the backend fulfills all domain rules, Swiss/Scandinavian editorial rigor, spatial furniture specs, freight logistics tiers, and security standards.

---

## 1. Architectural Architecture & Module Structure

```text
backend/
├── app/
│   ├── api/
│   │   ├── deps.py                      # RBAC, cookie extraction, session injection
│   │   └── v1/
│   │       ├── endpoints/
│   │       │   ├── auth.py              # Register, login, logout, me
│   │       │   ├── products.py          # Public catalog, filters, search, slug
│   │       │   ├── orders.py            # Checkout, state machine, customer history
│   │       │   ├── sellers.py           # Multi-vendor profiles, catalog, orders
│   │       │   ├── admin.py             # Moderation, commission take-rates, GMV
│   │       │   ├── reviews.py           # Customer verified reviews & seller replies
│   │       │   ├── shipping.py          # Curbside, Room of Choice, White-Glove
│   │       │   └── payments.py          # Stripe PaymentIntents & webhooks
│   │       └── router.py                # Aggregated v1 API router (33 endpoints)
│   ├── core/
│   │   ├── config.py                    # Pydantic BaseSettings (.env loading)
│   │   ├── security.py                  # Argon2id password hasher & JWT tokens
│   │   ├── permissions.py               # RBAC permission matrix
│   │   ├── exceptions.py                # RFC 7807 Problem Details exceptions
│   │   └── logging.py                   # Structured operational logger
│   ├── database/
│   │   ├── base.py                      # DeclarativeBase, UUIDMixin, TimestampMixin
│   │   ├── session.py                   # SQLAlchemy engine & sessionmaker
│   │   ├── connection.py                # Connection check & schema bootstrap
│   │   └── seed.py                      # Luxury catalog seeding script
│   ├── models/                          # 3NF relational models (31 tables)
│   │   ├── user.py                      # User, Address, UserSession
│   │   ├── seller.py                    # SellerProfile, Verification, Payout
│   │   ├── product.py                   # Category, Collection, Product, Variant, Image
│   │   ├── inventory.py                 # StockMovement, StockReservation
│   │   ├── cart.py                      # Cart, CartItem, Wishlist, WishlistItem
│   │   ├── order.py                     # Order, OrderItem, StatusHistory, Shipment
│   │   ├── payment.py                   # PaymentTransaction, PlatformCommission
│   │   ├── promotion.py                 # Coupon, CouponUsage
│   │   ├── review.py                    # Review
│   │   ├── notification.py              # Notification, SupportTicket
│   │   ├── audit.py                     # Immutable AuditLog
│   │   └── ai_preview.py                # Future AI Room Preview Session
│   ├── schemas/                         # Pydantic v2 schemas for all IO
│   ├── services/                        # Authoritative business logic
│   │   ├── auth_service.py              # Argon2id verification & JWT creation
│   │   ├── product_service.py           # Faceted filtering, search, curation
│   │   ├── order_service.py             # Atomic reservation, freight & commissions
│   │   ├── seller_service.py            # Workshop onboarding & verification
│   │   └── review_service.py            # Ratings & verified purchase reviews
│   ├── middleware/
│   │   └── errors.py                    # RFC 7807 exception interceptors
│   └── main.py                          # FastAPI application factory & CORS
├── alembic/                             # Migration version tree
│   ├── versions/
│   │   └── a9bedae5939a_initial_schema.py # Initial migration
│   ├── env.py
│   └── script.py.mako
├── tests/                               # Comprehensive Pytest test suite
│   ├── conftest.py                      # Test fixtures & database seeding
│   ├── test_auth.py                     # Login, register, JWT cookies, RBAC
│   ├── test_products.py                 # Search, filters, slug, related pieces
│   ├── test_orders.py                   # Freight tiers, tax, stock decrement
│   └── test_sellers_admin.py            # Verification queue, commissions, reviews
├── alembic.ini
├── requirements.txt
├── .env.example
└── .env
```

---

## 2. Database Models & Schema Design (3NF)

The database schema supports both PostgreSQL (via `postgresql://`) and local development/testing with SQLite:

### Identity & Access Control
- **`users`**: UUID primary key, unique email, Argon2id password hash, full name, role (`customer`, `seller`, `admin`), active status.
- **`addresses`**: Relational delivery addresses storing freight-critical properties: `has_stairs`, `has_freight_elevator`, and `delivery_notes`.
- **`user_sessions`**: Refresh token rotation hashes with IP and device tracking.

### Multi-Vendor Marketplace
- **`seller_profiles`**: Artisan business name, workshop location, established year, configurable take-rate (`commission_rate`, default 15%), verification status, payout status (`active`, `pending_review`, `suspended`).
- **`seller_verifications`**: Business registration document URLs, tax IDs, and admin approval records.
- **`seller_payouts`**: Per-order net payout tracking after platform commission take-rate deduction.

### Catalogue & Furniture Domain Specifications
- **`products`**: Spatial dimensions in JSON (`width`, `depth`, `height`, `seatHeight`, `minDoorwayWidth`, `weightLbs`), material disclosures (`primaryMaterial`, `upholsteryComposition`, `martindaleRubCount`, `woodFinish`, `joinery`, `sustainabilityCert`), room categories (`living`, `dining`, `bedroom`, `office`, `outdoor`, `entryway`), moderation flags (`is_approved`).
- **`product_variants`**: SKU, color name, hex color, fabric name, price adjustment, inventory stock, reserved quantity, 5-shot media gallery.

### Inventory, Cart & Orders
- **`stock_movements` & `stock_reservations`**: Tracks stock reservations and inventory changes.
- **`orders`**: Authoritative server-side subtotal, shipping fee, tax amount, discount, and total. Order state machine:
  `pending_payment` → `paid` → `processing` → `freight_dispatched` → `out_for_delivery` → `delivered`.
- **`order_items`**: Line items linked to individual vendor IDs for split fulfillment.
- **`order_status_history`**: Audit trail of all order transitions.

---

## 3. Domain Logic Implementation

1. **Three-Tier White-Glove Logistics**:
   - **Curbside Freight**: $99.00 (Free for orders ≥ $1,500).
   - **Room of Choice Inside Placement**: $179.00 (Free for orders ≥ $2,500).
   - **White-Glove Inside Placement & Assembly**: $249.00 (Free for orders ≥ $3,500).
   - Authoritative shipping calculation prevents client-side price tampering.

2. **Atomic Inventory Control**:
   - Validates available stock (`stock_quantity - reserved_quantity >= requested_quantity`).
   - Automatically rejects overselling attempts with RFC 7807 `InsufficientInventoryException` (HTTP 409).
   - Automatically decrements stock on order capture.

3. **Multi-Vendor Commission Split Ledger**:
   - For every order item, the seller's commission rate is inspected.
   - Generates platform revenue ledger (`platform_commissions`) and creates vendor payout entries (`seller_payouts`) with net balance calculated.

4. **Security & Cryptography**:
   - Argon2id password hashing with time cost 3, memory cost 64MB, parallelism 4.
   - JWT access tokens with 120-minute lifetime, set in `HttpOnly`, `SameSite=Lax` cookies (with Bearer authorization fallback).
   - Zero raw SQL queries (100% parameterized SQLAlchemy ORM).

---

## 4. API Specification (33 Endpoints)

| Method | Path | Description | Access |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Register customer or artisan seller | Public |
| `POST` | `/api/v1/auth/login` | Authenticate and set HttpOnly cookie | Public |
| `POST` | `/api/v1/auth/logout` | Clear session cookie | Public |
| `GET` | `/api/v1/auth/me` | Fetch authenticated user profile & addresses | Authenticated |
| `GET` | `/api/v1/products` | Search & faceted filtering (room, price, stock) | Public |
| `GET` | `/api/v1/products/slug/{slug}` | Fetch product by editorial slug | Public |
| `GET` | `/api/v1/products/{id}` | Fetch product by ID | Public |
| `GET` | `/api/v1/products/{id}/related`| Fetch curated related room pieces | Public |
| `POST` | `/api/v1/orders` | Create order with authoritative pricing & stock reservation | Customer |
| `GET` | `/api/v1/orders` | List orders (filtered by customerId or platform) | Customer / Admin |
| `GET` | `/api/v1/orders/{id}` | Order details, freight carrier, and tracking | Customer / Seller |
| `PATCH`| `/api/v1/orders/{id}/status` | Transition order lifecycle status | Seller / Admin |
| `GET` | `/api/v1/sellers` | List artisan workshops | Public |
| `GET` | `/api/v1/sellers/{id}/profile`| Seller workshop profile & metrics | Public |
| `GET` | `/api/v1/sellers/{id}/products`| Seller product inventory | Public |
| `POST` | `/api/v1/sellers/{id}/products`| Workshop submits new product for curation | Seller |
| `GET` | `/api/v1/sellers/{id}/orders` | Vendor split orders for dispatch | Seller |
| `PATCH`| `/api/v1/sellers/products/{pid}/variants/{vid}/inventory` | Update variant stock level | Seller |
| `GET` | `/api/v1/admin/sellers` | Seller verification queue | Admin |
| `PATCH`| `/api/v1/admin/sellers/{id}/verify` | Approve or suspend artisan workshop | Admin |
| `PATCH`| `/api/v1/admin/sellers/{id}/commission` | Update marketplace take-rate | Admin |
| `GET` | `/api/v1/admin/products` | Master catalog including unmoderated pieces | Admin |
| `PATCH`| `/api/v1/admin/products/{id}/approve` | Approve/reject piece for marketplace display | Admin |
| `GET` | `/api/v1/admin/orders` | Master orders ledger across all sellers | Admin |
| `GET` | `/api/v1/admin/analytics` | GMV, platform revenue, pending counts | Admin |
| `GET` | `/api/v1/reviews/products/{id}`| List verified customer reviews | Public |
| `POST` | `/api/v1/reviews` | Submit product review & rating | Customer |
| `POST` | `/api/v1/reviews/{id}/reply` | Workshop artisan reply to review | Seller |
| `GET` | `/api/v1/shipping/options` | Standard freight options & thresholds | Public |
| `POST` | `/api/v1/payments/create-intent`| Create Stripe PaymentIntent with idempotency | Customer |
| `POST` | `/api/v1/payments/webhook` | Process Stripe webhook events | Stripe |
| `GET` | `/` | System identity & documentation paths | Public |
| `GET` | `/health` | Live database connectivity health check | Public |

---

## 5. Verification & Test Suite Results

### Pytest Backend Test Suite (`backend/tests/`)
All 17 integration and unit tests pass with zero failures:
- `test_auth.py::test_login_success` **PASSED**
- `test_auth.py::test_login_invalid_password` **PASSED**
- `test_auth.py::test_register_customer` **PASSED**
- `test_auth.py::test_get_me_authenticated` **PASSED**
- `test_orders.py::test_create_order_success` **PASSED**
- `test_orders.py::test_create_order_insufficient_stock` **PASSED**
- `test_orders.py::test_get_customer_orders` **PASSED**
- `test_products.py::test_list_products_all` **PASSED**
- `test_products.py::test_filter_products_by_room` **PASSED**
- `test_products.py::test_filter_products_by_price` **PASSED**
- `test_products.py::test_get_product_by_slug` **PASSED**
- `test_products.py::test_get_related_products` **PASSED**
- `test_sellers_admin.py::test_get_sellers` **PASSED**
- `test_sellers_admin.py::test_update_product_inventory` **PASSED**
- `test_sellers_admin.py::test_admin_verify_seller` **PASSED**
- `test_sellers_admin.py::test_admin_update_commission` **PASSED**
- `test_sellers_admin.py::test_reviews_flow` **PASSED**

### Frontend Integration & Production Build
- **Vitest**: 16 unit tests passed in 5.33s across Cart, Checkout, and Components.
- **Vite Build**: Production bundle successfully generated in `dist/` with 0 errors (`index.html`, `index.css` 38.7 kB, `index.js` 393.4 kB).
- **Vite Proxy**: Configured in `vite.config.ts` mapping `/api` to `http://localhost:8000`.

---

## 6. How to Run the Backend Server

```powershell
# 1. Run migrations
python -m alembic -c backend/alembic.ini upgrade head

# 2. Seed database (if not already seeded)
python -m backend.app.database.seed

# 3. Start development server
uvicorn backend.app.main:app --reload --port 8000
```
- Interactive Swagger UI: `http://localhost:8000/docs`
- ReDoc Documentation: `http://localhost:8000/redoc`
