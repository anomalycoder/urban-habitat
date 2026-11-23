---
name: backend-fastapi-architecture
description: >-
  Production-grade FastAPI backend architecture: Python 3.12, async SQLAlchemy 2.0, Alembic,
  Pydantic v2 schemas, JWT/cookie auth with RBAC, Stripe payments, webhooks, Redis caching, and RFC 7807 errors.
---

# FastAPI Backend Engineering Architecture

## Overview
FurniView's backend is architected with modern Python 3.12+ and FastAPI, leveraging asynchronous I/O, strict Pydantic v2 typing, and async SQLAlchemy 2.0. The architecture follows a clean layered domain pattern separating HTTP transport, business service logic, and database repository persistence.

## Layered Architecture & Directory Layout
```text
backend/
├── app/
│   ├── api/
│   │   ├── v1/
│   │   │   ├── endpoints/
│   │   │   │   ├── auth.py         # Login, register, token refresh, logout
│   │   │   │   ├── products.py     # Public catalog, filters, search
│   │   │   │   ├── cart.py         # Guest & user cart operations
│   │   │   │   ├── orders.py       # Order creation, status tracking
│   │   │   │   ├── payments.py     # Stripe PaymentIntent, webhooks
│   │   │   │   ├── sellers.py      # Multi-vendor / artisan management
│   │   │   │   └── admin.py        # Catalog management & analytics
│   │   │   └── router.py           # Combined v1 API router
│   │   └── deps.py                 # Dependency injection (get_db, get_current_user)
│   ├── core/
│   │   ├── config.py               # Pydantic Settings (.env validation)
│   │   ├── security.py             # Password hashing (Argon2), JWT token creation
│   │   └── exceptions.py           # RFC 7807 Problem Details exception handlers
│   ├── db/
│   │   ├── session.py              # Async engine & sessionmaker (asyncpg)
│   │   └── base.py                 # DeclarativeBase with common mixins (ID, timestamps)
│   ├── models/                     # SQLAlchemy declarative models (Product, Order, User)
│   ├── schemas/                    # Pydantic v2 request/response models
│   ├── services/                   # Business logic (OrderService, StripeService)
│   ├── tasks/                      # Background jobs (email dispatch, image optimization)
│   └── main.py                     # FastAPI application factory, middleware, CORS
├── alembic/                        # Database migration scripts
├── tests/                          # Pytest suite with HTTPX async client
└── pyproject.toml                  # Poetry / UV / Pip dependency manifest
```

## Core Standards & References

1. **Clean Layering & Dependency Injection**:
   - Never write raw database queries inside endpoint route functions. Route functions call `Service` classes, which interact with `Repository` or `SQLAlchemy AsyncSession`.
   - Inject database sessions using FastAPI's `Depends(get_db)`.
   - Reference: [Clean Architecture & FastAPI Layering](./references/clean-architecture-fastapi.md)

2. **Async SQLAlchemy 2.0 & Alembic Migrations**:
   - Utilize `AsyncSession` with `asyncpg` driver.
   - Declarative models use Python type annotations (`Mapped[str]`, `mapped_column()`).
   - Reference: [Async SQLAlchemy & Alembic Migrations Guide](./references/async-sqlalchemy-alembic.md)

3. **Authentication, Secure Cookies & RBAC**:
   - Access tokens stored in `HttpOnly`, `Secure`, `SameSite=Lax` cookies to prevent XSS exfiltration.
   - Refresh token rotation stored with cryptographically secure session IDs.
   - Role-Based Access Control (`UserRole.CUSTOMER`, `UserRole.SELLER`, `UserRole.ADMIN`).
   - Reference: [Authentication, JWT, RBAC & Secure Cookies](./references/auth-jwt-rbac-cookies.md)

4. **Stripe Payments & Webhook Idempotency**:
   - Server-side creation of Stripe `PaymentIntent`.
   - Raw byte verification of `Stripe-Signature` header in webhooks.
   - Idempotent order fulfillment preventing double-dispatch on webhook replays.
   - Reference: [Stripe Payments & Webhooks Integration](./references/stripe-payment-webhooks.md)

5. **Background Jobs & Redis Caching**:
   - Non-blocking asynchronous task execution for email receipts and inventory alerts.
   - Redis caching for catalog hierarchy, featured collections, and rate limiting.
   - Reference: [Background Jobs & Redis Caching Strategy](./references/background-tasks-caching.md)
