# Accessibility Audit & WCAG Checklist

## Automated Audit via Playwright & Axe-Core
```ts
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("Product Detail Page Accessibility Audit", async ({ page }) => {
  await page.goto("/products/nordic-boucle-sofa");
  
  const accessibilityScanResults = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(accessibilityScanResults.violations).toEqual([]);
});
```

## Manual QA Verification Checklist
- [ ] Keyboard navigation test: Tab through entire checkout without touching the mouse.
- [ ] Color blindness contrast test: Check swatch indicators using Protanopia/Deuteranopia filters.
- [ ] Screen reader test: Verify NVDA / VoiceOver correctly announces price changes when selecting fabric swatches.
- [ ] Zoom test: Scale interface to 200% zoom; ensure no text truncation or broken layout overlaps.
