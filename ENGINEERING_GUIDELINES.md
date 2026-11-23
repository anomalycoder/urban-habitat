# FurniView — Engineering Guidelines & Development Standards

> **Role Authority**: Senior Engineering Lead, UI/UX Design Director, Frontend Architect, Backend Architect, Database Engineer, DevOps Engineer & QA Engineer  
> **Target Audience**: All future AI agents and software engineers contributing to the FurniView codebase  
> **Mandate**: Strict compliance with these guidelines is required across every commit, pull request, and code implementation.

---

## 1. Architectural Principles & Modularity Rules

1. **No Monolithic Components**:
   - Single React component files must never exceed 250 lines of code. If a component exceeds this threshold, decompose it into subcomponents, domain hooks (`useProductGallery()`), or presentation primitives.
2. **Strict Layer Separation (Backend)**:
   - Route handlers in `app/api/` handle HTTP requests, headers, and status codes.
   - Business services in `app/services/` execute business logic, inventory validation, and payment calculations.
   - Database operations in `app/db/` or models interact through SQLAlchemy async sessions.
   - Raw SQL queries inside endpoint functions are strictly prohibited.
3. **Type Safety Strictness**:
   - TypeScript must run in `strict: true` mode. `any` is strictly prohibited. Use explicit interfaces or generics.
   - Backend APIs must validate 100% of incoming payloads with Pydantic v2 schemas and serialize responses through explicit response models (`response_model=ProductOut`).

---

## 2. UI/UX Design Direction & Visual Quality Standard

FurniView is an **editorial luxury furniture marketplace**, not a generic SaaS tool.

1. **Aesthetic Benchmarks**:
   - **MOLO**: Kinetic minimalism, natural paper and timber textures, soft acoustics, and mono-material honesty.
   - **Crate & Barrel**: Warm lifestyle curation, room-coordination tools, and clear freight delivery transparency.
   - **Chairish**: Artisanal provenance, maker biographies, and material lineage.
   - **Article**: Direct Scandinavian simplicity and unambiguous dimension diagrams.
2. **Prohibited Patterns**:
   - NO neon gradient cards, matrix grids, or floating glow spheres.
   - NO excessive rounded corners (`rounded-3xl` or `rounded-full` buttons). Use crisp architectural radiuses (`rounded-sm` / 4px or `rounded-none`).
   - NO generic stock SaaS illustrations or spinning discount gamification popups.
3. **Color & Typography Discipline**:
   - Backgrounds: Warm editorial alabaster (`#FDFBF7`) and soft parchment (`#F5F2EB`). Never use pure `#000000` or raw `#FFFFFF`.
   - Typography: Serif display headings (`Playfair Display` / `Cormorant`) paired with high-legibility sans-serif UI copy (`Plus Jakarta Sans` / `Inter`).
   - Spacing: 100% strict 8pt spatial grid (`gap-2`, `gap-4`, `p-6`, `py-20`).

---

## 3. Frontend Implementation Standards

1. **State Management Protocol**:
   - **Server State**: Managed strictly through TanStack Query v5. Query keys must use the central `queryKeys` factory.
   - **Client State**: Ephemeral UI state (e.g. `isCartOpen`, `activeFilterDrawer`) managed via Zustand stores with `localStorage` persistence.
2. **Image Performance & Core Web Vitals**:
   - Every product image wrapper must use an explicit aspect ratio container (`aspect-[4/5]` or `aspect-[16/10]`) to ensure **CLS < 0.1**.
   - Hero PDP images must have `fetchPriority="high"` and responsive `srcset` (WebP/AVIF) to maintain **LCP < 2.5s**.
   - Below-the-fold modules (Reviews, Room Preview, Dimensions) must be lazy-loaded using `React.lazy()` and `Suspense` to ensure **INP < 200ms**.
3. **Resilience**:
   - Wrap feature domains (Reviews, Recommendations, Cart) in React Error Boundaries to prevent whole-page crashes during isolated failures.

---

## 4. Backend & API Implementation Standards

1. **Async Execution**:
   - All database access and external API calls must be asynchronous using `async/await`, `asyncpg`, and `httpx`.
2. **Error Format**:
   - Standardize all API error responses to RFC 7807 Problem Details (`application/problem+json`).
3. **Authentication & Cookies**:
   - JWT access tokens must be stored in `HttpOnly`, `Secure`, `SameSite=Lax` cookies.
   - Password hashing must use **Argon2id** (`passlib[argon2]`).
4. **Stripe Payments**:
   - Server-side creation of Stripe `PaymentIntent`.
   - Raw byte verification of `Stripe-Signature` header in webhooks.
   - Idempotent order processing based on Stripe event IDs.

---

## 5. Database Engineering & Concurrency Standards

1. **Schema Normalization**:
   - 3NF relational normalization for `users`, `products`, `product_variants`, `orders`, `order_items`, and `inventory`.
   - JSONB with GIN indexing for flexible spatial clearances and packaging dimensions.
2. **Inventory Concurrency & Zero Overselling**:
   - Inventory deduction must acquire row-level locks:
     ```sql
     SELECT stock_quantity FROM inventory WHERE variant_id = :id FOR UPDATE;
     ```
   - 15-minute reservation locks prevent race conditions during peak checkout demand.
3. **Migrations**:
   - Every database change must be committed as an Alembic migration script. Never run manual DDL in production.

---

## 6. Furniture Domain Specialization Rules

1. **Dimensional Data Requirements**:
   - Every product must store overall dimensions (`W × D × H`), seating dimensions (`seat height`, `seat depth`), minimum doorway clearance, and weight in lbs/kg.
2. **Durability Disclosure**:
   - Upholstery fabrics must publish **Martindale Rub Counts** (minimum 30,000 double rubs for heavy domestic use).
3. **Logistics Tiers**:
   - Support three explicit delivery options at checkout:
     - **Curbside Freight** ($99 / Free over $1,500)
     - **Room of Choice Inside Placement** ($179)
     - **White-Glove Inside Placement & Assembly** ($249)

---

## 7. AI Room Preview Architecture Rule

> [!IMPORTANT]
> The AI Room Preview feature belongs to a future development phase. Under no circumstances should AI dependencies delay core e-commerce delivery. Keep the architecture decoupled through async worker queues and extensible database contracts.

---

## 8. Security Engineering Mandates

1. **OWASP Top 10 Compliance**:
   - 100% parameterized SQLAlchemy queries (zero raw SQL string interpolation).
   - Strict Content Security Policy (CSP), HSTS, and X-Frame-Options headers.
   - Broken Object Level Authorization (BOLA/IDOR) checks on every order and profile endpoint.
2. **PCI-DSS Compliance**:
   - SAQ-A compliant: Raw credit card numbers and CVVs must NEVER touch FurniView backend servers. All card inputs use Stripe Elements hosted fields.
3. **Presigned Uploads**:
   - Direct-to-storage uploads via short-lived presigned URLs with MIME type and 10MB size limits.

---

## 9. Testing & Quality Assurance Verification Gates

1. **Coverage Thresholds**:
   - Unit tests (Vitest / Pytest): 85%+ branch coverage for business logic and calculation pipelines.
2. **End-to-End User Journeys (Playwright)**:
   - Full automated browser testing of the critical path: Catalog -> Swatch Selection -> Cart -> Checkout -> Stripe Mock -> Order Confirmation.
3. **Accessibility Audits**:
   - Zero critical or serious violations via `@axe-core/playwright` (WCAG 2.1 AA).
   - Full keyboard navigation verified (`Tab`, `Enter`, `Space`, `Esc`).

---

## 10. DevOps & Operational Standards

1. **Docker Multi-Stage Builds**:
   - Lightweight Alpine/distroless production containers running as non-root users (`appuser`).
2. **CI/CD Pipeline Gates**:
   - GitHub Actions automated checks on every pull request: linting (ESLint/Ruff), strict type-check (tsc/mypy), and test suites (Vitest/Pytest).
3. **Observability**:
   - Structured JSON logging with `X-Request-ID` correlation.
   - Sentry error tracking configured on both frontend and backend.
