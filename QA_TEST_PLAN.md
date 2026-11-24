# FurniView — Quality Assurance Test Plan (Phase 5)

## 1. Executive Summary & Quality Strategy
FurniView is an ultra-premium multi-vendor architectural furniture e-commerce marketplace. The Phase 5 QA Strategy establishes an end-to-end verification framework ensuring strict compliance with transactional integrity, concurrency guarantees, zero-trust role-based access control (RBAC), multi-vendor isolation (BOLA/IDOR protection), and pixel-perfect responsive ergonomics across desktop and mobile devices.

---

## 2. Testing Scope & Architecture Matrix

| Dimension | Scope & Framework | Execution Engine | Target Threshold |
| :--- | :--- | :--- | :--- |
| **Frontend Unit & Component** | React 18, Zustand, Radix UI, Tailwind CSS | Vitest + React Testing Library | 100% Pass, 0 Warnings |
| **Responsive Viewports** | 6 Form Factors (375px, 430px, 768px, 1280px, 1440px, 1920px) | Vitest DOM Simulation | 0 Horizontal Shift, 0 Overflow |
| **Backend Integration & API** | FastAPI 0.115, SQLAlchemy 2.0, Pydantic v2 | Pytest + Starlette TestClient | 100% Pass, < 3s Execution |
| **Concurrency & Race Conditions** | Multi-threaded checkout for final inventory units | Python `concurrent.futures` (5 threads) | Zero overselling, atomic rollback |
| **Security & Authorization** | OWASP Top 10, BOLA/IDOR, RBAC, Price Tampering | Pytest security assertions | 100% Parameterized, 0 Leaks |
| **Database Migrations** | Alembic DDL schema generation and upgrade | Alembic 1.14 | Clean apply on empty database |

---

## 3. Test Suites & Verification Modules

### 3.1 Customer Discovery & Shopping Journey
- **Product Catalog & Filters**: Room categories (`living`, `dining`, `bedroom`, `office`, `outdoor`), furniture categories (`seating`, `tables`, `storage`, `lighting`, `decor`), price ranges, and sorting algorithms.
- **Product Detail Pages (PDP)**: Swatch selection, dimensional clearance disclosures (W × D × H, seat height, weight, min doorway clearance), Martindale rub count badges, lead times, and artisan workshop credentials.
- **Cart & Bag Engine**: Real-time quantity adjustment, persistent storage sync, free white-glove shipping threshold progression ($2,500), and coupon discount computation.
- **Checkout & Freight Logistics**: 3-tier delivery options (Curbside $99, Room of Choice $179, White-Glove $249), elevator/stair disclosure flags, Stripe Elements SAQ-A compliant card tokenization, and server-authoritative monetary calculations.

### 3.2 Seller Portal & Multi-Vendor Operations
- **Workshop Profile Management**: Artisan story, workshop location, sustainable joinery disclosures, and payout details.
- **Catalog & Inventory Ownership**: Product variant CRUD, real-time stock replenishment, and cross-seller mutation prevention.
- **Order Fulfillment**: Dedicated seller order routing, freight carrier assignment (e.g. CEVA Logistics, R+L Carriers), and Bill of Lading (BOL) tracking updates.

### 3.3 Platform Admin & Governance
- **RBAC Enforcement**: Complete lockout of customer and seller tokens from administrative endpoints (`/api/v1/admin/*`).
- **Commission Management**: Dynamic tier adjustment (e.g., 15% standard commission) with immutable audit history.
- **Analytics & Platform Health**: Gross merchandise value (GMV), net platform revenue, active seller count, and dispute tracking.

### 3.4 Concurrency & Stress Validation
- **Overselling Test Suite**: High-contention race condition simulation where 5 concurrent checkout threads simultaneously attempt to acquire the final remaining unit of a limited-edition architectural piece.
- **Guaranteed Outcome**: Exactly 1 thread receives HTTP 201 Created; 4 competing threads receive HTTP 409 Conflict. Database inventory ends at exactly 0 and never drops into negative values.

---

## 4. Test Environments & Tooling

- **Frontend Runtime**: Node.js v20+, Vite 6, Vitest 2.1.9, JSDOM, `@testing-library/react`.
- **Backend Runtime**: Python 3.12, FastAPI, Starlette, SQLAlchemy 2.0.38, SQLite (in-memory/file testing with ACID isolation), Alembic 1.14.
- **Mocking & Fixtures**: Stripe Elements simulated tokens (`tok_visa`, `tok_simulated`), sandboxed database seeds, and deterministic UUID generation.
