# FurniView — Agent Development Rules & Knowledge System

## Project Identity
FurniView is an ultra-premium, editorial luxury furniture e-commerce marketplace combining modern Swiss typographic precision, Scandinavian warmth, and architectural materiality (inspired by MOLO, Crate & Barrel, Chairish, and Article).

## Core Rules for All Agent Sessions

1. **Architecture & Modularity**:
   - Never generate single monolithic files. Decompose React components into feature-driven slices (`src/features/<domain>/`).
   - Backend follows strict layering: `api/` (routes) -> `services/` (business logic) -> `db/` (SQLAlchemy 2.0 Async).
   - Use TypeScript `strict: true` and Pydantic v2 schemas for all interfaces.

2. **Design Quality & Aesthetics**:
   - Warm editorial palette (`#FDFBF7`, `#F5F2EB`, `#1C1917`). Never use pure `#000000` or raw electric primaries.
   - Refined architectural geometry (`rounded-sm` or `rounded-none`). Prohibit bubbly `rounded-3xl` pills or neon cyber-SaaS gradients.
   - Restrict animations (Framer Motion) to `transform` and `opacity` for 60fps performance and WCAG compliance.

3. **Domain Rigor & E-Commerce Logic**:
   - Furniture products must define spatial dimensions (W × D × H), seat heights, minimum doorway clearance, and weight in JSONB.
   - Upholstery fabrics require Martindale rub count durability disclosure.
   - Logistics support three tiers: Curbside Freight ($99), Room of Choice ($179), White-Glove Inside Placement & Assembly ($249).
   - Orders follow strict state machines with atomic 15-minute inventory reservation locks (`SELECT ... FOR UPDATE`).

4. **Security & Compliance**:
   - 100% parameterized SQLAlchemy queries (zero raw SQL string concatenation).
   - Store JWT tokens in `HttpOnly`, `Secure`, `SameSite=Lax` cookies. Never write tokens to `localStorage`.
   - Passwords hashed with Argon2id.
   - PCI-DSS SAQ-A compliant: card numbers never touch the backend; collected strictly via Stripe Elements.

5. **Future AI Room Preview**:
   - Keep decoupled via async worker queues (Redis/Celery) and presigned S3/R2 URLs. Never delay core e-commerce delivery for AI features.

## Available Workspace Skills (Progressive Disclosure)
- [uiux-design-principles](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-design-principles/SKILL.md)
- [uiux-luxury-editorial](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-luxury-editorial/SKILL.md)
- [uiux-animation-interactions](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-animation-interactions/SKILL.md)
- [uiux-component-systems](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/uiux-component-systems/SKILL.md)
- [frontend-architecture](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/frontend-architecture/SKILL.md)
- [backend-fastapi-architecture](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/backend-fastapi-architecture/SKILL.md)
- [database-postgresql-ecommerce](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/database-postgresql-ecommerce/SKILL.md)
- [ecommerce-domain-engine](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/ecommerce-domain-engine/SKILL.md)
- [furniture-domain-specialization](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/furniture-domain-specialization/SKILL.md)
- [ai-room-preview-architecture](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/ai-room-preview-architecture/SKILL.md)
- [security-engineering](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/security-engineering/SKILL.md)
- [testing-qa-strategy](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/testing-qa-strategy/SKILL.md)
- [devops-cloud-deployment](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/.agents/skills/devops-cloud-deployment/SKILL.md)

Refer to [DEVELOPMENT_SKILLS.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/DEVELOPMENT_SKILLS.md) and [ENGINEERING_GUIDELINES.md](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/ENGINEERING_GUIDELINES.md) for complete details.
