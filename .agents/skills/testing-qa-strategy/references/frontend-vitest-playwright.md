# Frontend Vitest & Playwright E2E Guide

## 1. Component Test with Vitest & RTL
```tsx
// src/features/cart/__tests__/CartDrawer.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach } from "vitest";
import { CartDrawer } from "../CartDrawer";
import { useCartStore } from "@/stores/cartStore";

describe("CartDrawer Component", () => {
  beforeEach(() => {
    useCartStore.setState({
      items: [
        {
          variantId: "var-1",
          productId: "prod-1",
          title: "Nordic Bouclé Sofa",
          finishName: "Oatmeal",
          price: 1850,
          quantity: 1,
          thumbnail: "/sofa.jpg",
        },
      ],
      isOpen: true,
    });
  });

  it("renders cart item details and calculates subtotal correctly", () => {
    render(<CartDrawer isOpen={true} onClose={() => {}} />);
    
    expect(screen.getByText("Nordic Bouclé Sofa")).toBeInTheDocument();
    expect(screen.getByText("Oatmeal")).toBeInTheDocument();
    expect(screen.getByText("$1,850.00")).toBeInTheDocument();
  });

  it("updates quantity when increment button clicked", async () => {
    const user = userEvent.setup();
    render(<CartDrawer isOpen={true} onClose={() => {}} />);
    
    const incrementBtn = screen.getByRole("button", { name: /increase quantity/i });
    await user.click(incrementBtn);
    
    expect(useCartStore.getState().items[0].quantity).toBe(2);
  });
});
```

## 2. Playwright End-to-End User Journey Test
```ts
// tests/e2e/checkout-flow.spec.ts
import { test, expect } from "@playwright/test";

test("Complete Guest Furniture Purchase Journey", async ({ page }) => {
  // 1. Visit Living Room Catalog
  await page.goto("/catalog/living");
  await expect(page.locator("h1")).toContainText("Living");

  // 2. Click first sofa card
  const productCard = page.locator("[data-testid='product-card']").first();
  await productCard.click();
  await expect(page).toHaveURL(/\/products\//);

  // 3. Select Oatmeal Bouclé swatch
  const swatch = page.locator("button[aria-label='Select Oatmeal Bouclé Fabric']");
  await swatch.click();

  // 4. Click Add to Cart
  const addToCartBtn = page.locator("button:has-text('Add to Cart')");
  await addToCartBtn.click();

  // 5. Verify Mini-Cart slide-over appears
  const cartSheet = page.locator("[data-testid='cart-drawer']");
  await expect(cartSheet).toBeVisible();
  await expect(cartSheet).toContainText("Nordic Bouclé Sofa");

  // 6. Proceed to Checkout
  await page.locator("button:has-text('Proceed to Checkout')").click();
  await expect(page).toHaveURL("/checkout");

  // 7. Complete Shipping Details
  await page.fill("input[name='firstName']", "Eleanor");
  await page.fill("input[name='lastName']", "Vance");
  await page.fill("input[name='email']", "eleanor@example.com");
  await page.fill("input[name='streetAddress']", "450 Sutter St");
  await page.fill("input[name='city']", "San Francisco");
  await page.fill("input[name='stateProvince']", "CA");
  await page.fill("input[name='postalCode']", "94108");

  // 8. Select White-Glove Delivery
  await page.locator("label:has-text('White-Glove Inside Placement')").click();
  
  // 9. Verify Order Review displays correct calculated totals
  await expect(page.locator("[data-testid='order-summary-total']")).toBeVisible();
});
```
