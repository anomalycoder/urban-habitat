---
name: testing-qa-strategy
description: >-
  Testing and quality assurance standards: Vitest, React Testing Library, Playwright E2E,
  Pytest async HTTPX fixtures, transaction rollbacks, accessibility audits, and workflow test matrices for FurniView.
---

# Testing & Quality Assurance Engineering Standards

## Overview
Quality engineering in FurniView validates complete customer and vendor business workflows—from catalog filtering and swatch selection to cart checkout, payment authorization, freight delivery calculation, and admin inventory management. Testing verifies system behavior under edge cases and error states, not merely that pages mount.

## Testing Architecture

1. **Frontend Unit & Component Testing (Vitest + React Testing Library)**:
   - Test user-visible outcomes rather than internal component state.
   - Mock API interactions using Mock Service Worker (MSW) or isolated query clients.
   - Reference: [Frontend Vitest & Playwright E2E Guide](./references/frontend-vitest-playwright.md)

2. **Backend API & Integration Testing (Pytest + HTTPX + Async DB)**:
   - Test every endpoint with `httpx.AsyncClient`.
   - Use transactional test database fixtures that automatically rollback after every test case, ensuring 100% test isolation.
   - Mock external payment gateways (Stripe) and transactional email providers (Resend).
   - Reference: [Backend Pytest & Async HTTPX Testing Guide](./references/backend-pytest-httpx.md)

3. **End-to-End User Journey Testing (Playwright)**:
   - Full automated browser tests covering:
     - Scenario A: Guest discovers sofa -> selects Bouclé swatch -> adds to cart -> proceeds to checkout -> enters freight delivery address -> completes order.
     - Scenario B: Out-of-stock combination disables Add-to-Cart CTA.
     - Scenario C: Mobile viewport responsive test (navigation drawer, touch swatches).
   - Reference: [Comprehensive QA Test Matrix & Workflows](./references/qa-test-matrix.md)

4. **Automated Accessibility Testing (`@axe-core/react` / `playwright-axe`)**:
   - Run automated axe audits on all primary views: Homepage, PLP, PDP, Cart Drawer, Checkout, Account.
   - Reference: [Accessibility Audit & WCAG Checklist](./references/accessibility-audit-checklist.md)
