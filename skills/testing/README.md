# Testing & Quality Assurance Reference Library

## Associated Agent Skill
- Location: `.agents/skills/testing-qa-strategy/`
- Skill Name: `testing-qa-strategy`

## Purpose & When to Use
Use when writing unit tests, API integration tests, end-to-end browser tests, accessibility audits, and regression tests.

## Key Principles & Best Practices
1. **Workflow-Centric Testing**: Test actual customer journeys (browsing -> swatch -> cart -> checkout -> order confirmation), not just whether components render.
2. **Transactional DB Rollbacks**: Ensure Pytest database tests leave zero state contamination between runs.
3. **Zero Critical Axe Violations**: Run `@axe-core/playwright` accessibility audits across all core views.

## References & Deep Dives
- [Frontend Vitest & Playwright E2E Guide](../../.agents/skills/testing-qa-strategy/references/frontend-vitest-playwright.md)
- [Backend Pytest & Async HTTPX Testing Guide](../../.agents/skills/testing-qa-strategy/references/backend-pytest-httpx.md)
- [Comprehensive QA Test Matrix & Workflows](../../.agents/skills/testing-qa-strategy/references/qa-test-matrix.md)
- [Accessibility Audit & WCAG Checklist](../../.agents/skills/testing-qa-strategy/references/accessibility-audit-checklist.md)
