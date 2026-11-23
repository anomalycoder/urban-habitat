# Backend Engineering Reference Library

## Associated Agent Skill
- Location: `.agents/skills/backend-fastapi-architecture/`
- Skill Name: `backend-fastapi-architecture`

## Purpose & When to Use
Use when building REST APIs, business services, database access routines, authentication handlers, payment workflows, and background job runners.

## Key Principles & Best Practices
1. **Layered Domain Architecture**: Clear boundary separation between Endpoints -> Services -> Repositories -> SQLAlchemy Models.
2. **Async I/O**: End-to-end non-blocking async execution using FastAPI, `asyncpg`, and asyncio.
3. **Strict Validation**: Pydantic v2 schemas for all request inputs and response outputs.
4. **Resilient Payments**: Raw webhook signature verification and idempotent order processing.

## References & Deep Dives
- [FastAPI Clean Layered Architecture](../../.agents/skills/backend-fastapi-architecture/references/clean-architecture-fastapi.md)
- [Async SQLAlchemy & Alembic Migrations](../../.agents/skills/backend-fastapi-architecture/references/async-sqlalchemy-alembic.md)
- [JWT, RBAC & HttpOnly Cookie Security](../../.agents/skills/backend-fastapi-architecture/references/auth-jwt-rbac-cookies.md)
- [Stripe Payments & Webhook Idempotency](../../.agents/skills/backend-fastapi-architecture/references/stripe-payment-webhooks.md)
- [Background Tasks & Redis Caching](../../.agents/skills/backend-fastapi-architecture/references/background-tasks-caching.md)
