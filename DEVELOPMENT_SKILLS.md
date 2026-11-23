# FurniView — Complete Development Skill Inventory & Architecture

> **Project**: FurniView — Luxury Furniture Marketplace  
> **Status**: Initialization Phase Complete (Zero Application Code Written)  
> **Document Purpose**: Authoritative index of all installed engineering skills, reference documentation, compatibility evaluations, and environment architecture.

---

## 1. Installed Skill Inventory & Locations

All primary skills are installed in `.agents/skills/` following the Antigravity skill specification (with YAML frontmatter and progressive disclosure subdirectories) and organized categorically in `skills/`.

| # | Skill Name | Category | Primary Location | Intended Usage | Key References Included |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `uiux-design-principles` | Design & UI/UX | `.agents/skills/uiux-design-principles/` | Foundational HCI, Nielsen-Norman heuristics, Gestalt visual hierarchy, 8pt spacing grid, WCAG 2.1 AA accessibility, e-commerce conversion patterns. | • [nielsen-heuristics.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-design-principles/references/nielsen-heuristics.md)<br>• [gestalt-visual-hierarchy.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-design-principles/references/gestalt-visual-hierarchy.md)<br>• [typography-color-spacing.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-design-principles/references/typography-color-spacing.md)<br>• [accessibility-wcag.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-design-principles/references/accessibility-wcag.md)<br>• [ecommerce-ux-conversion.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-design-principles/references/ecommerce-ux-conversion.md) |
| **2** | `uiux-luxury-editorial` | Design | `.agents/skills/uiux-luxury-editorial/` | Editorial layout direction, Swiss grid precision, Scandinavian warmth, asymmetric bento layouts, high-end visual inspirations (MOLO, Crate & Barrel, Chairish, Article). | • [molo-paper-aesthetic.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-luxury-editorial/references/molo-paper-aesthetic.md)<br>• [crate-barrel-chairish-article-analysis.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-luxury-editorial/references/crate-barrel-chairish-article-analysis.md)<br>• [editorial-layouts-bento.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-luxury-editorial/references/editorial-layouts-bento.md)<br>• [product-presentation-galleries.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-luxury-editorial/references/product-presentation-galleries.md)<br>• [mega-menu-discovery.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-luxury-editorial/references/mega-menu-discovery.md) |
| **3** | `uiux-animation-interactions` | UI/UX & Motion | `.agents/skills/uiux-animation-interactions/` | Framer Motion recipes, Lenis smooth scrolling, GSAP ScrollTrigger, image reveal curtain effects, 60fps GPU acceleration guidelines, reduced-motion accessibility. | • [framer-motion-recipes.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-animation-interactions/references/framer-motion-recipes.md)<br>• [lenis-scrolltrigger-integration.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-animation-interactions/references/lenis-scrolltrigger-integration.md)<br>• [performance-60fps-guidelines.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-animation-interactions/references/performance-60fps-guidelines.md) |
| **4** | `uiux-component-systems` | Component Design | `.agents/skills/uiux-component-systems/` | Architectural integration of Tailwind CSS, Radix UI headless primitives, shadcn/ui custom components, Lucide Icons (1.5px stroke), and curated Motion Primitives. | • [design-tokens-tailwind.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-component-systems/references/design-tokens-tailwind.md)<br>• [component-architecture-radix-shadcn.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-component-systems/references/component-architecture-radix-shadcn.md)<br>• [compatibility-matrix.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-component-systems/references/compatibility-matrix.md) |
| **5** | `frontend-architecture` | Frontend | `.agents/skills/frontend-architecture/` | React 19/18, TypeScript strict mode, Vite architecture, TanStack Query v5 server caching, Zustand client persistence, React Hook Form, Zod validation, Web Vitals, Error Boundaries. | • [vite-react-ts-setup.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/frontend-architecture/references/vite-react-ts-setup.md)<br>• [state-management-query-zustand.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/frontend-architecture/references/state-management-query-zustand.md)<br>• [forms-validation-zod.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/frontend-architecture/references/forms-validation-zod.md)<br>• [performance-web-vitals.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/frontend-architecture/references/performance-web-vitals.md)<br>• [error-boundaries-resilience.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/frontend-architecture/references/error-boundaries-resilience.md) |
| **6** | `backend-fastapi-architecture` | Backend | `.agents/skills/backend-fastapi-architecture/` | Python 3.12+, FastAPI layered clean architecture, async SQLAlchemy 2.0 with asyncpg, Alembic migrations, Pydantic v2 settings & schemas, JWT HttpOnly cookies, Stripe integration, Redis. | • [clean-architecture-fastapi.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/backend-fastapi-architecture/references/clean-architecture-fastapi.md)<br>• [async-sqlalchemy-alembic.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/backend-fastapi-architecture/references/async-sqlalchemy-alembic.md)<br>• [auth-jwt-rbac-cookies.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/backend-fastapi-architecture/references/auth-jwt-rbac-cookies.md)<br>• [stripe-payment-webhooks.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/backend-fastapi-architecture/references/stripe-payment-webhooks.md)<br>• [background-tasks-caching.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/backend-fastapi-architecture/references/background-tasks-caching.md) |
| **7** | `database-postgresql-ecommerce` | Database | `.agents/skills/database-postgresql-ecommerce/` | PostgreSQL 16+ production DDL, 3NF transactional core, JSONB spatial dimensions, B-tree & GIN indexes, Full-Text Search, row-level locks for inventory, PgBouncer pooling, PITR backups. | • [schema-ddl-ecommerce.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/database-postgresql-ecommerce/references/schema-ddl-ecommerce.md)<br>• [indexing-optimization.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/database-postgresql-ecommerce/references/indexing-optimization.md)<br>• [transactions-concurrency-locks.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/database-postgresql-ecommerce/references/transactions-concurrency-locks.md)<br>• [backup-recovery-pgbouncer.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/database-postgresql-ecommerce/references/backup-recovery-pgbouncer.md) |
| **8** | `ecommerce-domain-engine` | E-Commerce | `.agents/skills/ecommerce-domain-engine/` | Order lifecycle state machine, atomic 15-minute checkout inventory reservations, guest-to-user cart merging, multi-vendor commission splits, tiered white-glove shipping rates, promotions. | • [order-state-machine.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/ecommerce-domain-engine/references/order-state-machine.md)<br>• [inventory-reservation-model.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/ecommerce-domain-engine/references/inventory-reservation-model.md)<br>• [cart-guest-merge-flow.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/ecommerce-domain-engine/references/cart-guest-merge-flow.md)<br>• [pricing-discount-engine.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/ecommerce-domain-engine/references/pricing-discount-engine.md)<br>• [multi-vendor-marketplace.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/ecommerce-domain-engine/references/multi-vendor-marketplace.md) |
| **9** | `furniture-domain-specialization` | Furniture Domain | `.agents/skills/furniture-domain-specialization/` | Detailed furniture dimensions (overall, seating, clearance), Martindale rub count durability, timber species (White Oak, Walnut), fabric swatches, freight logistics (Curbside vs White-Glove). | • [furniture-specifications-taxonomy.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/furniture-domain-specialization/references/furniture-specifications-taxonomy.md)<br>• [material-durability-swatches.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/furniture-domain-specialization/references/material-durability-swatches.md)<br>• [logistics-freight-white-glove.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/furniture-domain-specialization/references/logistics-freight-white-glove.md)<br>• [interior-room-curation.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/furniture-domain-specialization/references/interior-room-curation.md) |
| **10** | `ai-room-preview-architecture` | AI Integration | `.agents/skills/ai-room-preview-architecture/` | Future phase architecture: decoupled async image-to-image pipeline, computer vision segmentation, perspective placement, inpainting prompts, extensible schema contracts. | • [decoupled-ai-pipeline.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/ai-room-preview-architecture/references/decoupled-ai-pipeline.md)<br>• [segmentation-inpainting-spec.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/ai-room-preview-architecture/references/segmentation-inpainting-spec.md)<br>• [extensible-data-contracts.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/ai-room-preview-architecture/references/extensible-data-contracts.md) |
| **11** | `security-engineering` | Security | `.agents/skills/security-engineering/` | OWASP Top 10 prevention, SQLi prevention, Argon2id password hashing, HttpOnly SameSite cookies, CORS origin whitelisting, PCI-DSS SAQ-A Stripe compliance, presigned upload URLs. | • [owasp-top-10-prevention.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/security-engineering/references/owasp-top-10-prevention.md)<br>• [auth-cookie-jwt-security.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/security-engineering/references/auth-cookie-jwt-security.md)<br>• [secure-file-upload-pipeline.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/security-engineering/references/secure-file-upload-pipeline.md)<br>• [pci-dss-stripe-compliance.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/security-engineering/references/pci-dss-stripe-compliance.md) |
| **12** | `testing-qa-strategy` | Testing & QA | `.agents/skills/testing-qa-strategy/` | Vitest unit/component tests, Playwright multi-step user journey E2E, Pytest async HTTPX fixtures, automated database rollbacks, `@axe-core/playwright` accessibility audits. | • [frontend-vitest-playwright.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/testing-qa-strategy/references/frontend-vitest-playwright.md)<br>• [backend-pytest-httpx.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/testing-qa-strategy/references/backend-pytest-httpx.md)<br>• [qa-test-matrix.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/testing-qa-strategy/references/qa-test-matrix.md)<br>• [accessibility-audit-checklist.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/testing-qa-strategy/references/accessibility-audit-checklist.md) |
| **13** | `devops-cloud-deployment` | DevOps | `.agents/skills/devops-cloud-deployment/` | Multi-stage Docker builds (Python 3.12 & Node 22), Docker Compose local dev stack, GitHub Actions CI/CD pipelines, Cloudflare edge hosting topology, Sentry error tracking. | • [docker-compose-production.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/devops-cloud-deployment/references/docker-compose-production.md)<br>• [github-actions-ci-cd.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/devops-cloud-deployment/references/github-actions-ci-cd.md)<br>• [monitoring-sentry-logging.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/devops-cloud-deployment/references/monitoring-sentry-logging.md)<br>• [cloud-hosting-topology.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/devops-cloud-deployment/references/cloud-hosting-topology.md) |

---

## 2. Source Repositories & Specifications
Every installed skill derives strictly from official, maintained industry specifications and architectural references:
- **Nielsen Norman Group**: Usability heuristics & e-commerce research.
- **W3C WAI**: Web Content Accessibility Guidelines (WCAG) 2.1 Level AA.
- **Radix UI Primitives**: Headless accessible components (`@radix-ui/*`).
- **Tailwind CSS & shadcn/ui**: Modern utility-first CSS & atomic component design system.
- **Framer Motion & Lenis**: Declarative animation engine and inertial smooth scrolling.
- **FastAPI & Pydantic**: Modern async Python Web framework & strict validation.
- **SQLAlchemy 2.0 & Alembic**: Next-gen async relational mapping & database migrations.
- **PostgreSQL 16**: Enterprise relational and JSONB database engine.
- **Stripe API**: PaymentIntents, Stripe Elements, and Webhook security.
- **OWASP Foundation**: OWASP Top 10 & API Security Top 10 defensive guidelines.
- **Playwright & Vitest**: High-speed unit testing & cross-browser end-to-end automation.

---

## 3. Evaluated & Filtered Components (Reasons & Alternatives)

| Library / Tool | Evaluation Result | Reason for Filtering | Selected Alternative |
| :--- | :--- | :--- | :--- |
| **Aceternity UI (Heavy WebGL/Neon)** | **Filtered Out** | Relies on high-GPU canvas shaders, neon glowing borders, and dark cyber-SaaS aesthetics that directly violate FurniView's tactile, organic, warm editorial brand identity. | Headless **Radix UI** primitives styled with FurniView's custom **Tailwind CSS** editorial tokens and subtle **Framer Motion** transitions. |
| **Generic CSS-in-JS (styled-components / Emotion)** | **Filtered Out** | Increases JavaScript bundle weight, incurs runtime CSS generation overhead, and causes hydration mismatches in modern React streaming/Vite environments. | Zero-runtime **Tailwind CSS** coupled with `class-variance-authority` (CVA). |
| **Direct S3 Uploads via API Backend** | **Filtered Out** | Buffering multi-megabyte customer room photos or artisan catalog uploads inside FastAPI workers exhausts server RAM and creates denial-of-service risks. | **Presigned S3 / Cloudflare R2 Upload URLs** with client-side direct upload and strict server MIME/size token validation. |

---

## 4. Reused Agent Capabilities & Builtin Customizations
- **Antigravity Customization Engine**: Discovered via `.agents/skills/` and progressive disclosure documentation.
- **Git VCS Integration**: Initialized empty git repository for version control and change tracking.
- **Node v22.18.0 & Python 3.12.10**: Verified host developer runtimes configured and ready for application dependencies.

---

## 5. Recommended Production Technology Stack

```
[ Frontend: React 19 / Vite + TypeScript + Tailwind CSS + Radix UI / shadcn + Framer Motion ]
                                          |
                              REST API (JSON / HTTP-Only Cookies)
                                          |
[ Backend: Python 3.12 + FastAPI + Pydantic v2 + SQLAlchemy 2.0 Async + Asyncpg ]
            |                                         |
            v                                         v
[ PostgreSQL 16 + PgBouncer ]                [ Redis (Cache & Rate Limits) ]
```

---

## 6. Identified Compatibility Considerations & Solutions
1. **React 19 & Radix UI / shadcn/ui**:
   - *Consideration*: React 19 introduces new ref handling and actions.
   - *Resolution*: Pinned compatible package versions with exact peer dependencies in `package.json`.
2. **SQLAlchemy 2.0 Async with Alembic**:
   - *Consideration*: Standard synchronous Alembic configurations fail on `asyncpg` connection strings.
   - *Resolution*: Engineered `alembic/env.py` async migration runner utilizing `connection.run_sync(do_run_migrations)`.
3. **Stripe Webhook Raw Bytes**:
   - *Consideration*: FastAPI's automatic JSON parsing consumes the request body, preventing HMAC signature verification.
   - *Resolution*: Webhook endpoint consumes `await request.body()` as raw bytes before signature verification.

---

## 7. Recommended Phased Development Workflow
1. **Phase 1: Foundation Setup**: Initialize Vite React frontend with Tailwind editorial tokens and FastAPI backend scaffolding with PostgreSQL connection.
2. **Phase 2: Data Models & Catalog Engine**: Deploy Alembic migrations for Products, Variants, and Categories; build faceted PLP and PDP with responsive galleries.
3. **Phase 3: Cart, Checkout & Orders**: Build Zustand cart, guest cart merging, 15-minute inventory reservation locks, and Stripe PaymentIntent integration.
4. **Phase 4: Multi-Vendor Artisan Portal**: Vendor onboarding, product listing forms, and commission split calculation.
5. **Phase 5: Automated Testing & CI/CD**: Deploy Vitest component suites, Pytest API integration tests, and Playwright E2E purchase workflows.
6. **Phase 6: Future AI Room Preview**: Connect async worker queue and inpainting pipelines to extensible schema contracts established in Phase 1.
