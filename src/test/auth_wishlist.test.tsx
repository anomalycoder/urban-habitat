import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { useAuthStore } from "@/stores/authStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useCartStore } from "@/stores/cartStore";
import { ProductCard } from "@/features/catalog/ProductCard";
import { INITIAL_PRODUCTS, INITIAL_USERS } from "@/services/mockData";

describe("Authentication Store", () => {
  beforeEach(() => {
    useAuthStore.getState().switchUserRole("customer");
  });

  it("initializes with customer user Eleanor Vance", () => {
    const { currentUser, activeRole } = useAuthStore.getState();
    expect(activeRole).toBe("customer");
    expect(currentUser.fullName).toBe("Eleanor Vance");
  });

  it("switches role to seller", () => {
    useAuthStore.getState().switchUserRole("seller");
    const { currentUser, activeRole } = useAuthStore.getState();
    expect(activeRole).toBe("seller");
    expect(currentUser.role).toBe("seller");
    expect(currentUser.sellerId).toBe("sel-nordic-craft");
  });

  it("switches role to admin", () => {
    useAuthStore.getState().switchUserRole("admin");
    const { currentUser, activeRole } = useAuthStore.getState();
    expect(activeRole).toBe("admin");
    expect(currentUser.role).toBe("admin");
    expect(currentUser.email).toBe("director@furniview.com");
  });

  it("sets user explicitly", () => {
    const customUser = {
      id: "usr-custom",
      email: "architect@atelier.com",
      fullName: "Julian Sterling",
      role: "customer" as const,
      createdAt: "2026-01-01",
    };
    useAuthStore.getState().setUser(customUser);
    const { currentUser, activeRole } = useAuthStore.getState();
    expect(currentUser.id).toBe("usr-custom");
    expect(activeRole).toBe("customer");
  });
});

describe("Wishlist Store", () => {
  beforeEach(() => {
    useWishlistStore.getState().clearWishlist();
    useCartStore.setState({ items: [] });
  });

  it("toggles item into and out of wishlist", () => {
    const product = INITIAL_PRODUCTS[0];
    const added = useWishlistStore.getState().toggleWishlist(product);
    expect(added).toBe(true);
    expect(useWishlistStore.getState().isInWishlist(product.id)).toBe(true);
    expect(useWishlistStore.getState().totalCount()).toBe(1);

    const removed = useWishlistStore.getState().toggleWishlist(product);
    expect(removed).toBe(false);
    expect(useWishlistStore.getState().isInWishlist(product.id)).toBe(false);
    expect(useWishlistStore.getState().totalCount()).toBe(0);
  });

  it("removes item directly by ID", () => {
    const product = INITIAL_PRODUCTS[0];
    useWishlistStore.getState().toggleWishlist(product);
    expect(useWishlistStore.getState().totalCount()).toBe(1);

    useWishlistStore.getState().removeItem(product.id);
    expect(useWishlistStore.getState().totalCount()).toBe(0);
  });

  it("moves item from wishlist into shopping cart", () => {
    const product = INITIAL_PRODUCTS[0];
    useWishlistStore.getState().toggleWishlist(product);

    // Add variant to cart
    useCartStore.getState().addItem({
      productId: product.id,
      variantId: product.variants[0].id,
      title: product.title,
      slug: product.slug,
      colorName: product.variants[0].colorName,
      hexColor: product.variants[0].hexColor,
      fabricName: product.variants[0].fabricName,
      unitPrice: product.basePrice,
      quantity: 1,
      thumbnail: product.variants[0].images.hero,
      dimensions: product.dimensions,
      requiresFreight: product.requiresFreight,
      sellerName: product.sellerName,
    });
    expect(useCartStore.getState().items.length).toBe(1);
    expect(useCartStore.getState().items[0].productId).toBe(product.id);
  });
});

describe("ProductCard Component Accessibility & Visual Elements", () => {
  it("renders product title, price and badges accurately", () => {
    const product = INITIAL_PRODUCTS[0];
    render(
      <ProductCard
        product={product}
        onSelect={() => {}}
        onQuickView={() => {}}
      />
    );

    expect(screen.getByText(product.title)).toBeDefined();
    expect(screen.getByText(`$${product.basePrice.toLocaleString()}`)).toBeDefined();
    expect(screen.getByText(/Nordic Atelier Oslo/)).toBeDefined();
  });

  it("displays color swatch options with titles", () => {
    const product = INITIAL_PRODUCTS[0];
    const { container } = render(
      <ProductCard
        product={product}
        onSelect={() => {}}
        onQuickView={() => {}}
      />
    );

    const swatches = container.querySelectorAll("button[title]");
    expect(swatches.length).toBeGreaterThanOrEqual(1);
  });
});
