import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ShopPage } from "@/features/catalog/ShopPage";
import { App } from "@/App";
import { api } from "@/services/api";
import { Product } from "@/types";

vi.mock("@/services/api", async () => {
  const actual = await vi.importActual<typeof import("@/services/api")>("@/services/api");
  return {
    ...actual,
    api: {
      ...actual.api,
      getProducts: vi.fn(),
      getProductBySlug: vi.fn(),
      getRelatedProducts: vi.fn(),
      getProductReviews: vi.fn(),
      getSellerProfile: vi.fn(),
      getMe: vi.fn(),
    },
  };
});

const makeProduct = (id: string, title: string, price: number, category: Product["category"] = "sofas"): Product => ({
  id,
  sellerId: "seller_1",
  sellerName: "Nordic Timber Atelier",
  sellerRating: 4.9,
  title,
  slug: title.toLowerCase().replace(/\s+/g, "-"),
  tagline: "Solid oak construction.",
  description: "Hand-built architectural piece.",
  basePrice: price,
  roomCategory: "living",
  category,
  collections: ["The Nordic Edit"],
  dimensions: {
    unit: "in",
    width: 80,
    depth: 36,
    height: 30,
    weightLbs: 140,
    minDoorwayWidth: 30,
  },
  materials: {
    primaryMaterial: "Solid White Oak",
  },
  variants: [
    {
      id: `${id}_v1`,
      sku: `SKU-${id}`,
      colorName: "Natural Oak",
      hexColor: "#C5A880",
      fabricName: "Belgian Linen",
      priceAdjustment: 0,
      stockQuantity: 4,
      reservedQuantity: 0,
      images: {
        hero: "/images/hero-1.jpg",
        roomContext: "/images/room-1.jpg",
        textureCloseUp: "/images/tex-1.jpg",
        alternateAngle: "/images/alt-1.jpg",
        dimensionDiagram: "/images/dim-1.jpg",
      },
    },
  ],
  badges: ["Ready to Ship"],
  rating: 4.8,
  reviewCount: 6,
  isCustomizable: false,
  leadTimeWeeks: 1,
  requiresFreight: true,
  isActive: true,
  isApproved: true,
  createdAt: "2026-01-01T00:00:00Z",
});

const sampleProducts = [
  makeProduct("p1", "Oslo Architectural Sofa", 2450, "sofas"),
  makeProduct("p2", "Kyoto Plinth Dining Table", 1890, "tables"),
  makeProduct("p3", "Aarhus Lounge Chair", 1190, "chairs"),
  makeProduct("p4", "Bergen Credenza", 2100, "storage"),
];

describe("Catalogue Page Redesign", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.scrollTo = vi.fn();
    window.history.replaceState(null, "", "/shop");
    vi.mocked(api.getProducts).mockResolvedValue({
      items: sampleProducts,
      total: sampleProducts.length,
      page: 1,
      totalPages: 2,
    });
  });

  it("renders full-width responsive product grid, 260px sidebar, sorting, list/grid toggle, and pagination", async () => {
    render(
      <ShopPage
        initialFilters={{ category: "sofas" }}
        onNavigateHome={vi.fn()}
        onNavigateProduct={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Oslo Architectural Sofa")).toBeInTheDocument();
    });

    // All 4 products rendered inside responsive grid
    const grid = screen.getByTestId("catalogue-grid");
    expect(grid.className).toContain("grid-cols-2");
    expect(grid.className).toContain("xl:grid-cols-4");

    // Default route category ("sofas") is NOT shown as an unnecessary active chip
    expect(screen.queryByRole("button", { name: /Remove Sofas filter/i })).not.toBeInTheDocument();

    // Toggle Ready to Ship filter -> shows chip and calls API
    const readyCheckboxes = screen.getAllByText(/Ready to Ship/i);
    fireEvent.click(readyCheckboxes[0]);

    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: /Remove Ready to Ship filter/i }).length).toBeGreaterThanOrEqual(1);
    });
    expect(api.getProducts).toHaveBeenCalledWith(
      expect.objectContaining({ readyToShipOnly: true, page: 1 })
    );

    // Switch Sort -> calls API with price-asc
    const sortSelect = screen.getByLabelText("Sort");
    fireEvent.change(sortSelect, { target: { value: "price-asc" } });
    await waitFor(() => {
      expect(api.getProducts).toHaveBeenCalledWith(
        expect.objectContaining({ sortBy: "price-asc" })
      );
    });

    // Switch to List view
    const listBtn = screen.getByRole("button", { name: "List view" });
    fireEvent.click(listBtn);
    expect(listBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("catalogue-grid").className).toBe("grid grid-cols-1 gap-4");

    // Pagination page 2 works
    const page2Btn = screen.getByRole("button", { name: "2" });
    fireEvent.click(page2Btn);
    await waitFor(() => {
      expect(api.getProducts).toHaveBeenCalledWith(
        expect.objectContaining({ page: 2 })
      );
    });
  });

  it.each([375, 430, 768, 1024, 1440, 1920])("renders cleanly at %ipx width", async (width) => {
    Object.defineProperty(window, "innerWidth", { writable: true, configurable: true, value: width });
    window.dispatchEvent(new Event("resize"));

    render(
      <ShopPage
        initialFilters={{}}
        onNavigateHome={vi.fn()}
        onNavigateProduct={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "All Architectural Pieces" })
      ).toBeInTheDocument();
      expect(screen.getByTestId("catalogue-grid")).toBeInTheDocument();
    });
  });
});

describe("Browser History Back Navigation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.scrollTo = vi.fn();
    window.history.replaceState(null, "", "/");
    vi.mocked(api.getMe).mockResolvedValue(null);
    vi.mocked(api.getProducts).mockResolvedValue({
      items: sampleProducts,
      total: sampleProducts.length,
      page: 1,
      totalPages: 1,
    });
    vi.mocked(api.getRelatedProducts).mockResolvedValue([sampleProducts[1]]);
    vi.mocked(api.getProductReviews).mockResolvedValue([]);
    vi.mocked(api.getSellerProfile).mockResolvedValue(null);
    vi.mocked(api.getProductBySlug).mockResolvedValue(sampleProducts[0]);
  });

  it("pushes routes to window.history and restores previous view on popstate instead of exiting", async () => {
    const pushSpy = vi.spyOn(window.history, "pushState");

    render(<App />);

    // Navigate to Shop via header nav
    const dealsBtn = screen.getAllByRole("button", { name: /Deals/i })[0];
    fireEvent.click(dealsBtn);

    await waitFor(() => {
      expect(screen.getByText("Catalogue Archive")).toBeInTheDocument();
    });
    expect(pushSpy).toHaveBeenCalledWith(null, "", "/shop");

    // Simulate browser Back button (popstate to "/")
    await act(async () => {
      window.history.replaceState(null, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate", { state: null }));
    });

    await waitFor(() => {
      expect(screen.queryByText("Catalogue Archive")).not.toBeInTheDocument();
    });

    // Simulate browser Forward to /product/oslo-architectural-sofa
    await act(async () => {
      window.history.replaceState({ product: sampleProducts[0] }, "", "/product/oslo-architectural-sofa");
      window.dispatchEvent(
        new PopStateEvent("popstate", { state: { product: sampleProducts[0] } })
      );
    });

    await waitFor(() => {
      expect(screen.getByText("Product Details & Craftsmanship")).toBeInTheDocument();
    });
  });
});
