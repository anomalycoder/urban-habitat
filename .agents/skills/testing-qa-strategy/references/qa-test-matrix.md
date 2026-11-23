# Comprehensive QA Test Matrix & Workflows

| Test Suite | Scope | Target Threshold | Automation Tool |
| :--- | :--- | :--- | :--- |
| **Unit Tests** | State reducers, tax calculation, price formatter, dimension clearance | 85%+ branch coverage | Vitest / Pytest |
| **Component Tests** | Swatch selector, CartDrawer, ShippingForm, ProductGallery | All interactive states | React Testing Library |
| **Integration Tests** | Order creation, inventory reservation, guest cart merge, payment intent | 100% critical endpoints | Pytest + HTTPX + Async DB |
| **E2E Journeys** | Catalog browsing -> Filter -> PDP -> Swatch -> Cart -> Checkout -> Stripe Mock -> Order Confirmation | Zero test failures on PR | Playwright |
| **Responsive QA** | Mobile (375px), Tablet (768px), Desktop (1024px), Widescreen (1440px+) | Zero horizontal overflow | Playwright Device Emulation |
| **Error-State QA** | Network timeout during checkout, card declined, out-of-stock race condition | Clear user guidance | Vitest / Playwright mocks |
| **Performance QA** | Core Web Vitals (LCP < 2.5s, CLS < 0.1, INP < 200ms) | Lighthouse Score >= 90 | Lighthouse CI |
| **Accessibility QA**| WCAG 2.1 AA Compliance, keyboard navigation, focus trap, screen readers | 0 critical axe-core violations | @axe-core/playwright |
