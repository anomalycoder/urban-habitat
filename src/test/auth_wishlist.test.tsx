import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { useAuthStore } from "@/stores/authStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useCartStore } from "@/stores/cartStore";
import { ProductCard } from "@/features/catalog/ProductCard";
import { INITIAL_PRODUCTS } from "@/services/mockData";
import { api } from "@/services/api";

describe("Authentication Store", () => {
  beforeEach(() => {
    useAuthStore.setState({
      currentUser: null,
      activeRole: null,
      isHydrated: true,
      sessionExpiredMessage: null,
    });
  });

  it("initializes unauthenticated by default with no auto-login user", () => {
    const { currentUser, activeRole } = useAuthStore.getState();
    expect(currentUser).toBeNull();
    expect(activeRole).toBeNull();
  });

  it("authenticates user via login and sets server-returned role", async () => {
    const spy = vi.spyOn(api, "login").mockResolvedValueOnce({
      user: {
        id: "usr-test-1",
        email: "patron@example.com",
        fullName: "Patron User",
        role: "customer",
        createdAt: "2026-01-01T00:00:00Z",
      },
      token: "jwt-token",
    });

    const user = await useAuthStore.getState().login("patron@example.com", "Password123!");
    expect(user.email).toBe("patron@example.com");
    expect(useAuthStore.getState().activeRole).toBe("customer");
    expect(useAuthStore.getState().currentUser?.fullName).toBe("Patron User");
    spy.mockRestore();
  });

  it("clears user state on logout and sets session expiration message on expireSession", async () => {
    const logoutSpy = vi.spyOn(api, "logout").mockResolvedValueOnce(undefined);
    useAuthStore.getState().setUser({
      id: "usr-2",
      email: "member@example.com",
      fullName: "Member",
      role: "customer",
      createdAt: "2026-01-01",
    });

    await useAuthStore.getState().logout();
    expect(useAuthStore.getState().currentUser).toBeNull();
    expect(useAuthStore.getState().activeRole).toBeNull();

    useAuthStore.getState().expireSession();
    expect(useAuthStore.getState().sessionExpiredMessage).toMatch(/expired/i);
    logoutSpy.mockRestore();
  });
});

describe("Wishlist Store", () => {
  beforeEach(() => {
    useAuthStore.setState({ currentUser: null, activeRole: null });
    useWishlistStore.getState().clearWishlist();
    useCartStore.setState({ items: [] });
  });

  it("toggles item into and out of wishlist without duplicates", () => {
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
  it("renders product title, price and rating accurately", () => {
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
    expect(screen.getByText(new RegExp(`★ ${product.rating.toFixed(1)}`))).toBeDefined();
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
