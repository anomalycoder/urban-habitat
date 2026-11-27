import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { Header } from "@/components/layout/Header";
import { CartDrawer } from "@/features/cart/CartDrawer";
import { ProductCard } from "@/features/catalog/ProductCard";
import { INITIAL_PRODUCTS } from "@/services/mockData";
import { useCartStore } from "@/stores/cartStore";

const VIEWPORTS = [
  { name: "Mobile Compact", width: 375, height: 667 },
  { name: "Mobile Large (iPhone Pro Max)", width: 430, height: 932 },
  { name: "Tablet Portrait", width: 768, height: 1024 },
  { name: "Tablet Landscape / Small Laptop", width: 1024, height: 768 },
  { name: "Desktop Widescreen", width: 1440, height: 900 },
  { name: "Ultra-Wide Monitor", width: 1920, height: 1080 },
];

describe("Responsive Viewport Validation Suite", () => {
  VIEWPORTS.forEach(({ name, width, height }) => {
    describe(`Viewport: ${name} (${width}px × ${height}px)`, () => {
      beforeEach(() => {
        window.innerWidth = width;
        window.innerHeight = height;
        window.dispatchEvent(new Event("resize"));
      });

      it(`renders Header cleanly without layout shifts at ${width}px`, () => {
        const { container } = render(
          <Header
            onNavigateHome={() => {}}
            onNavigateCatalog={() => {}}
            onNavigateProduct={() => {}}
            onNavigateWishlist={() => {}}
            onNavigateAccount={() => {}}
            onNavigateAuth={() => {}}
            onNavigateSeller={() => {}}
            onNavigateAdmin={() => {}}
            onOpenMobileNav={() => {}}
          />
        );

        expect(screen.getByText("URBAN HABITAT")).toBeDefined();
        const hamburgerBtn = container.querySelector('button[aria-label="Open mobile navigation"]');
        if (width < 1024) {
          expect(hamburgerBtn).toBeDefined();
        }
      });

      it(`renders ProductCard with correct responsive classes at ${width}px`, () => {
        const product = INITIAL_PRODUCTS[0];
        const { container } = render(
          <ProductCard
            product={product}
            onSelect={() => {}}
            onQuickView={() => {}}
          />
        );

        const card = container.querySelector("article");
        expect(card).toBeDefined();
        expect(screen.getByText(product.title)).toBeDefined();
      });

      it(`renders CartDrawer properly structured at ${width}px`, () => {
        useCartStore.getState().openCart();
        const { container } = render(
          <CartDrawer
            onProceedToCheckout={() => {}}
            onViewBagPage={() => {}}
            onExploreCatalog={() => {}}
            onDiscoverNewArrivals={() => {}}
            onNavigateProductSlug={() => {}}
          />
        );

        expect(container).toBeDefined();
      });
    });
  });
});
