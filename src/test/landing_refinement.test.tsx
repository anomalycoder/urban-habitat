import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Header } from "@/components/layout/Header";
import { MegaMenu } from "@/components/layout/MegaMenu";
import { Footer } from "@/components/layout/Footer";
import { HomePage } from "@/features/home/HomePage";
import { HeroSculptural } from "@/features/home/HeroSculptural";
import { ProductCard } from "@/features/catalog/ProductCard";
import { App } from "@/App";
import { INITIAL_PRODUCTS } from "@/services/mockData";
import { useAuthStore } from "@/stores/authStore";

describe("Landing Page UI/UX Refinements", () => {
  beforeEach(() => {
    useAuthStore.setState({
      currentUser: null,
      activeRole: null,
      isHydrated: true,
      sessionExpiredMessage: null,
    });
    window.history.pushState(null, "", "/");
  });

  it("removes Admin Login and exposed role credentials from public Header navigation", () => {
    render(
      <Header
        onNavigateHome={() => {}}
        onNavigateCatalog={() => {}}
        onNavigateProduct={() => {}}
        onNavigateWishlist={() => {}}
        onNavigateAccount={() => {}}
        onNavigateAuth={() => {}}
        onNavigateSeller={() => {}}
        onOpenMobileNav={() => {}}
      />
    );

    expect(screen.queryByText(/Admin Login/i)).toBeNull();
    expect(screen.queryByText(/AdminPass123!/i)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    expect(screen.queryByText(/Marketplace Admin/i)).toBeNull();
    expect(screen.queryByText(/Admin Credentials/i)).toBeNull();
    expect(screen.getByRole("menuitem", { name: "Sign In" })).toBeInTheDocument();
  });

  it("renders Furniture MegaMenu with valid local product image (fixes broken 404 image)", () => {
    render(
      <MegaMenu
        isOpen={true}
        activeTab="furniture"
        onClose={() => {}}
        onNavigate={() => {}}
      />
    );

    const img = screen.getByAltText("Astral Lounge Chair") as HTMLImageElement;
    expect(img).toBeInTheDocument();
    expect(img.getAttribute("src")).toBe("/product-chair-1.jpg");
  });

  it("navigates Hero carousel slides with accessible controls", () => {
    render(<HeroSculptural onNavigateCatalog={() => {}} />);

    expect(screen.getByText(/New Collection/i)).toBeInTheDocument();
    const nextBtn = screen.getByRole("button", { name: "Next slide" });
    fireEvent.click(nextBtn);
    expect(screen.getByText(/The Art Within/i)).toBeInTheDocument();
  });

  it("renders HomePage without mismatched mountain landscape image or fabricated review claims", async () => {
    const { container } = render(
      <HomePage onNavigateCatalog={() => {}} onNavigateProduct={() => {}} />
    );

    await waitFor(() => {
      expect(screen.getByText(INITIAL_PRODUCTS[0].title)).toBeInTheDocument();
    });

    const html = container.innerHTML;
    expect(html).not.toContain("photo-1565191999001-551c187427bb");
    expect(screen.queryByText(/100% Verified Delivery/i)).toBeNull();
    expect(screen.queryByText(/Verified Residences/i)).toBeNull();
  });

  it("renders ProductCard with at most one restrained badge", () => {
    const product = INITIAL_PRODUCTS[0];
    const { container } = render(
      <ProductCard
        product={product}
        onSelect={() => {}}
        onQuickView={() => {}}
      />
    );

    expect(screen.getByText("Ready to Ship")).toBeInTheDocument();
    expect(screen.queryByText(/10% Offer/i)).toBeNull();
    const topLeftBadges = container.querySelectorAll(".top-3.left-3 > *");
    expect(topLeftBadges.length).toBeLessThanOrEqual(1);
  });

  it("renders updated Footer with contact details, separate seller portal link, and SVG payment logos", () => {
    render(<Footer onNavigateCatalog={() => {}} onNavigateSeller={() => {}} />);

    // Top 4-pillar strip and newsletter email form removed per user request
    expect(screen.queryByText(/Natural Materiality/i)).toBeNull();
    expect(screen.queryByText(/White-Glove Freight/i)).toBeNull();
    expect(screen.queryByText(/Clearance Specs/i)).toBeNull();
    expect(screen.queryByText(/Studio Direct/i)).toBeNull();
    expect(screen.queryByPlaceholderText(/Email address/i)).toBeNull();

    // Contact details & separate seller link present
    expect(screen.getByText(/Contact Us/i)).toBeInTheDocument();
    expect(screen.getByText(/\+1 \(415\) 890-4200/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Partner Seller Portal/i })).toBeInTheDocument();

    // Small crisp SVG logos rendered for Safe Checkout
    expect(screen.getByLabelText("Apple Pay").querySelector("svg")).toBeInTheDocument();
    expect(screen.getByLabelText("Google Pay").querySelector("svg")).toBeInTheDocument();
    expect(screen.getByLabelText("Visa").querySelector("svg")).toBeInTheDocument();
    expect(screen.getByLabelText("Mastercard").querySelector("svg")).toBeInTheDocument();
    expect(screen.getByLabelText("American Express").querySelector("svg")).toBeInTheDocument();
    expect(screen.getByLabelText("Stripe").querySelector("svg")).toBeInTheDocument();
  });

  it("routes /admin through unified Sign-In experience when unauthenticated", () => {
    const scrollSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    window.history.pushState(null, "", "/admin");
    render(<App />);

    expect(screen.getByText(/Welcome back\./i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    scrollSpy.mockRestore();
  });
});
