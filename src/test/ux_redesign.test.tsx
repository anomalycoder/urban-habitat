import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { WishlistPage } from "@/features/wishlist/WishlistPage";
import { CartDrawer } from "@/features/cart/CartDrawer";
import { CartPage } from "@/features/cart/CartPage";
import { AuthForm } from "@/features/auth/AuthForm";
import { ProfileDropdown } from "@/components/layout/ProfileDropdown";
import { ShipmentTimeline } from "@/features/account/ShipmentTimeline";
import { OrderCard } from "@/features/account/OrderCard";
import { CustomerAccountView } from "@/features/account/CustomerAccountView";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useCartStore } from "@/stores/cartStore";
import { useAuthStore } from "@/stores/authStore";
import { INITIAL_PRODUCTS } from "@/services/mockData";
import { api } from "@/services/api";
import { Order } from "@/types";

describe("Customer UX Redesign — Wishlist, Cart, Auth, Profile & Account", () => {
  beforeEach(() => {
    useAuthStore.setState({
      currentUser: null,
      activeRole: null,
      isHydrated: true,
      sessionExpiredMessage: null,
    });
    useWishlistStore.setState({ items: [], isLoading: false, error: null });
    useCartStore.setState({
      items: [],
      isOpen: false,
      promoCode: "",
      discountPercentage: 0,
      serverSummary: null,
    });
  });

  it("renders thoughtful EmptyWishlist and allows guest wishlist management without forcing login", async () => {
    render(<WishlistPage onNavigateProduct={() => {}} onExploreCatalog={() => {}} />);

    expect(screen.getByText("Your Saved Pieces")).toBeInTheDocument();
    expect(screen.getByText("A space for pieces you love.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Explore Furniture/i })).toBeInTheDocument();

    // Add item as guest -> appears in collection without redirect
    act(() => {
      useWishlistStore.getState().toggleWishlist(INITIAL_PRODUCTS[0]);
    });

    await waitFor(() => {
      expect(screen.getByText(INITIAL_PRODUCTS[0].title)).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: /Add to Bag/i })).toBeInTheDocument();
  });

  it("renders EmptyCart and compact CartDrawer with View Bag and Checkout actions", () => {
    useCartStore.getState().openCart();
    render(
      <CartDrawer
        onProceedToCheckout={() => {}}
        onViewBagPage={() => {}}
        onExploreCatalog={() => {}}
        onDiscoverNewArrivals={() => {}}
        onNavigateProductSlug={() => {}}
      />
    );

    expect(screen.getByText("Your next favourite piece awaits.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Explore the Collection/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Discover New Arrivals/i })).toBeInTheDocument();
  });

  it("renders Full CartPage with quantity controls, subtotal, and checkout summary", () => {
    const prod = INITIAL_PRODUCTS[0];
    useCartStore.setState({
      items: [
        {
          productId: prod.id,
          variantId: prod.variants[0].id,
          title: prod.title,
          slug: prod.slug,
          colorName: prod.variants[0].colorName,
          hexColor: prod.variants[0].hexColor,
          fabricName: prod.variants[0].fabricName,
          unitPrice: prod.basePrice,
          quantity: 1,
          availableStock: 4,
          inStock: true,
          thumbnail: prod.variants[0].images.hero,
          dimensions: prod.dimensions,
          requiresFreight: prod.requiresFreight,
          sellerName: prod.sellerName,
        },
      ],
    });

    render(
      <CartPage
        onExploreCatalog={() => {}}
        onDiscoverNewArrivals={() => {}}
        onProceedToCheckout={() => {}}
        onNavigateProductSlug={() => {}}
      />
    );

    expect(screen.getByText("Order Summary")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Proceed to Checkout/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: new RegExp(`Increase quantity for ${prod.title}`) }));
    expect(useCartStore.getState().items[0].quantity).toBe(2);
  });

  it("validates AuthForm sign-in, registration rules, password visibility, and role-based login routing", async () => {
    const onSuccess = vi.fn();
    render(<AuthForm onSuccess={onSuccess} />);

    // Toggle password visibility
    const pwInput = screen.getByLabelText("Password") as HTMLInputElement;
    expect(pwInput.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(pwInput.type).toBe("text");

    // Invalid email validation
    fireEvent.change(screen.getByLabelText("Email Address"), { target: { value: "bad-email" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/valid email address/i);

    // Valid unified login routing for admin user via server response
    const loginSpy = vi.spyOn(api, "login").mockResolvedValueOnce({
      user: {
        id: "usr-adm",
        email: "admin-user@example.com",
        fullName: "Admin User",
        role: "admin",
        createdAt: "2026-01-01",
      },
      token: "jwt-admin",
    });

    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "admin-user@example.com" },
    });
    fireEvent.change(pwInput, { target: { value: "StrongSecret123!" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(
        expect.objectContaining({ role: "admin", email: "admin-user@example.com" })
      );
    });
    loginSpy.mockRestore();
  });

  it("renders customer-only ProfileDropdown links without role switcher bypasses", () => {
    render(
      <ProfileDropdown
        currentUser={{
          id: "u1",
          email: "client@example.com",
          fullName: "Alex Rivera",
          role: "customer",
          createdAt: "2026-01-01",
        }}
        onClose={() => {}}
        onNavigateAccountTab={() => {}}
        onNavigateWishlist={() => {}}
        onNavigateAuth={() => {}}
        onNavigateSellerPortal={() => {}}
        onNavigateAdminPortal={() => {}}
        onSignOut={() => {}}
      />
    );

    expect(screen.getByText("Alex Rivera")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "My Account" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "My Orders" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "My Wishlist" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Delivery Addresses" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Account Settings" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Sign Out" })).toBeInTheDocument();
    expect(screen.queryByText(/Admin/i)).toBeNull();
    expect(screen.queryByText(/Studio Portal/i)).toBeNull();
  });

  it("renders ShipmentTimeline accurately without marking future steps as completed", () => {
    render(<ShipmentTimeline status="paid" />);

    expect(screen.getByText("Order Placed")).toBeInTheDocument();
    expect(screen.getByText("Payment Confirmed (Current)")).toBeInTheDocument();
    expect(screen.getByText("Delivered")).toHaveClass("text-stone-400");
  });

  it("renders OrderCard with status icon/text, eligible cancel action, and confirmation modal in AccountView", async () => {
    const sampleOrder: Order = {
      id: "ord-t1",
      orderNumber: "FV-2026-10001",
      customerId: "u1",
      customerName: "Alex Rivera",
      customerEmail: "client@example.com",
      status: "paid",
      items: [
        {
          id: "oi-1",
          productId: "prod-3",
          variantId: "var-astral-cognac",
          title: "Astral Architectural Lounge Chair",
          colorName: "Tuscan Cognac Leather",
          thumbnail: "/product-chair-1.jpg",
          unitPrice: 1290,
          quantity: 1,
          totalPrice: 1290,
          sellerId: "sel-nordic-craft",
        },
      ],
      subtotal: 1290,
      shippingFee: 179,
      taxAmount: 106.43,
      discountAmount: 0,
      totalAmount: 1575.43,
      deliveryTier: "room_of_choice",
      shippingAddress: {
        firstName: "Alex",
        lastName: "Rivera",
        email: "client@example.com",
        phone: "+1 555-0100",
        streetAddress: "100 Main St",
        city: "San Francisco",
        stateProvince: "CA",
        postalCode: "94105",
        country: "United States",
        hasStairs: false,
        hasFreightElevator: true,
      },
      createdAt: "2026-11-20T10:00:00Z",
    };

    const ordSpy = vi.spyOn(api, "getMyOrders").mockResolvedValueOnce([sampleOrder]);
    const addrSpy = vi.spyOn(api, "getAddresses").mockResolvedValueOnce([]);

    useAuthStore.setState({
      currentUser: {
        id: "u1",
        email: "client@example.com",
        fullName: "Alex Rivera",
        role: "customer",
        createdAt: "2026-01-01",
      },
      activeRole: "customer",
    });

    render(
      <CustomerAccountView
        onNavigateProduct={() => {}}
        onExploreCatalog={() => {}}
        onSignedOut={() => {}}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("FV-2026-10001")).toBeInTheDocument();
    });

    // Clicking Cancel Order opens accessible confirmation modal
    fireEvent.click(screen.getByRole("button", { name: "Cancel Order" }));
    expect(screen.getByText("Cancel Order?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Confirm Cancellation" })).toBeInTheDocument();

    ordSpy.mockRestore();
    addrSpy.mockRestore();
  });
});
