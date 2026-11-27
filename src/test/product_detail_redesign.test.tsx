import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ProductGallery } from "@/features/product/ProductGallery";
import { SwatchPicker } from "@/features/product/SwatchPicker";
import { DeliveryTierSelector } from "@/features/product/DeliveryTierSelector";
import { ReviewSection } from "@/features/product/ReviewSection";
import { ProductDetailPage } from "@/features/product/ProductDetailPage";
import { Product, ProductVariant, Review } from "@/types";
import { api } from "@/services/api";
import { useCartStore } from "@/stores/cartStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useAuthStore } from "@/stores/authStore";

vi.mock("@/services/api", async () => {
  const actual = await vi.importActual<typeof import("@/services/api")>("@/services/api");
  return {
    ...actual,
    api: {
      ...actual.api,
      getProductReviews: vi.fn(),
      submitReview: vi.fn(),
      replyToReview: vi.fn(),
      getSellerProfile: vi.fn(),
      getRelatedProducts: vi.fn(),
      getProducts: vi.fn(),
    },
  };
});

const mockVariantInStock: ProductVariant = {
  id: "var_walnut",
  sku: "FV-WAL-01",
  colorName: "Smoked Walnut",
  hexColor: "#5C4033",
  fabricName: "Belgian Linen",
  priceAdjustment: 0,
  stockQuantity: 3,
  reservedQuantity: 0,
  images: {
    hero: "/images/sofa-hero.jpg",
    roomContext: "/images/sofa-room.jpg",
    textureCloseUp: "/images/sofa-hero.jpg", // Intentional duplicate to test deduplication
    alternateAngle: "/images/sofa-angle.jpg",
    dimensionDiagram: "/images/sofa-diagram.jpg",
  },
};

const mockVariantPremium: ProductVariant = {
  id: "var_boucle",
  sku: "FV-BCL-02",
  colorName: "Ivory Boucle",
  hexColor: "#F2EFE9",
  fabricName: "Alpine Wool Boucle",
  priceAdjustment: 250,
  stockQuantity: 4,
  reservedQuantity: 0,
  images: {
    hero: "/images/sofa-boucle.jpg",
    roomContext: "/images/sofa-boucle-room.jpg",
    textureCloseUp: "/images/sofa-boucle-tex.jpg",
    alternateAngle: "/images/sofa-boucle-angle.jpg",
    dimensionDiagram: "/images/sofa-diagram.jpg",
  },
};

const mockVariantOutOfStock: ProductVariant = {
  id: "var_out",
  sku: "FV-OUT-03",
  colorName: "Charcoal Velvet",
  hexColor: "#2C2A29",
  fabricName: "Mohair Velvet",
  priceAdjustment: 400,
  stockQuantity: 2,
  reservedQuantity: 2, // Available = 0
  images: {
    hero: "/images/sofa-charcoal.jpg",
    roomContext: "/images/sofa-charcoal.jpg",
    textureCloseUp: "/images/sofa-charcoal.jpg",
    alternateAngle: "/images/sofa-charcoal.jpg",
    dimensionDiagram: "/images/sofa-charcoal.jpg",
  },
};

const mockProduct: Product = {
  id: "prod_test_1",
  sellerId: "seller_nordic",
  sellerName: "Nordic Timber Atelier",
  sellerRating: 4.9,
  title: "Oslo Architectural Sofa",
  slug: "oslo-architectural-sofa",
  tagline: "Low-slung solid oak frame with deep down-wrapped cushions.",
  description: "Hand-built in small batches using kiln-dried European oak and mortise-and-tenon joinery.",
  basePrice: 2450,
  originalPrice: 2800,
  roomCategory: "living",
  category: "sofas",
  collections: ["Nordic Edit"],
  dimensions: {
    unit: "in",
    width: 88,
    depth: 38,
    height: 30,
    weightLbs: 165,
    seatHeight: 16.5,
    seatDepth: 23,
    minDoorwayWidth: 32,
  },
  materials: {
    primaryMaterial: "Solid European White Oak",
    secondaryMaterial: "Brushed Brass",
    upholsteryComposition: "85% Belgian Linen, 15% Cotton",
    martindaleRubCount: 50000,
    woodFinish: "Matte Hardwax Oil",
    joinery: "Mortise & Tenon",
    sustainabilityCert: "FSC-Certified 100%",
  },
  variants: [mockVariantInStock, mockVariantPremium, mockVariantOutOfStock],
  badges: ["Ready to Ship", "Bestseller"],
  rating: 4.9, // Intentionally mismatched with 0 backend reviews to ensure UI does not lie
  reviewCount: 14,
  isCustomizable: false,
  leadTimeWeeks: 2,
  requiresFreight: true,
  isActive: true,
  isApproved: true,
  createdAt: "2026-01-01T00:00:00Z",
};

const mockRelatedProduct: Product = {
  ...mockProduct,
  id: "prod_related_2",
  title: "Kyoto Travertine Plinth",
  slug: "kyoto-travertine-plinth",
  category: "tables",
  basePrice: 1290,
  originalPrice: undefined,
  variants: [
    {
      ...mockVariantInStock,
      id: "var_rel_1",
      sku: "FV-REL-01",
      colorName: "Honed Travertine",
      fabricName: "Natural Stone",
    },
  ],
};

describe("ProductGallery", () => {
  it("deduplicates identical image URLs, switches thumbnails, and toggles lightbox with Escape", () => {
    render(
      <ProductGallery
        variant={mockVariantInStock}
        title="Oslo Architectural Sofa"
        badgeLabel="Ready to Ship"
      />
    );

    // 5 slots in mockVariantInStock, but textureCloseUp === hero so only 4 unique images
    const thumbButtons = screen.getAllByRole("tab");
    expect(thumbButtons).toHaveLength(4);
    expect(screen.getByText("Ready to Ship")).toBeInTheDocument();

    // Switch thumbnail via click
    fireEvent.click(thumbButtons[1]);
    expect(thumbButtons[1]).toHaveAttribute("aria-selected", "true");

    // Keyboard arrow navigation
    fireEvent.keyDown(thumbButtons[1], { key: "ArrowRight" });
    expect(thumbButtons[2]).toHaveAttribute("aria-selected", "true");

    // Open lightbox
    const zoomBtn = screen.getByRole("button", { name: /Open fullscreen image gallery/i });
    fireEvent.click(zoomBtn);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    // Close with Escape
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("SwatchPicker", () => {
  it("renders radiogroup, handles variant switch, and disables out-of-stock variant with Unavailable label", () => {
    const onSelect = vi.fn();
    render(
      <SwatchPicker
        variants={[mockVariantInStock, mockVariantPremium, mockVariantOutOfStock]}
        selectedVariantId="var_walnut"
        onSelectVariant={onSelect}
        rubCount={50000}
      />
    );

    expect(screen.getByRole("radiogroup")).toBeInTheDocument();
    expect(screen.getByText(/50,000 Martindale rubs/i)).toBeInTheDocument();
    expect(screen.getByText("Unavailable")).toBeInTheDocument();

    const radios = screen.getAllByRole("radio");
    expect(radios[0]).toHaveAttribute("aria-checked", "true");
    expect(radios[2]).toBeDisabled();

    fireEvent.click(radios[1]);
    expect(onSelect).toHaveBeenCalledWith(mockVariantPremium);

    fireEvent.click(radios[2]);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});

describe("DeliveryTierSelector", () => {
  it("allows accessible radio selection between delivery tiers", () => {
    const onSelect = vi.fn();
    render(
      <DeliveryTierSelector
        selectedTier="curbside"
        onSelectTier={onSelect}
        orderSubtotal={2450}
      />
    );

    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(3);
    expect(radios[0]).toHaveAttribute("aria-checked", "true");

    fireEvent.click(radios[2]);
    expect(onSelect).toHaveBeenCalledWith("white_glove");
  });
});

describe("ReviewSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows empty honest state when 0 reviews exist instead of fake 4.9/5 ratings", async () => {
    vi.mocked(api.getProductReviews).mockResolvedValue([]);
    const onLoaded = vi.fn();

    render(
      <ReviewSection
        productId="prod_test_1"
        productTitle="Oslo Architectural Sofa"
        onReviewsLoaded={onLoaded}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("No reviews yet")).toBeInTheDocument();
    });
    expect(
      screen.getByText("Be the first to share your experience with this piece.")
    ).toBeInTheDocument();
    expect(screen.queryByText("4.9")).not.toBeInTheDocument();
    expect(onLoaded).toHaveBeenCalledWith({ count: 0, averageRating: 0 });
  });

  it("computes real average rating and displays Verified Purchase only for verified buyers", async () => {
    const realReviews: Review[] = [
      {
        id: "rev_1",
        productId: "prod_test_1",
        productTitle: "Oslo Architectural Sofa",
        authorName: "Elena R.",
        rating: 5,
        title: "Architectural presence",
        content: "Solid oak joinery is impeccable.",
        verifiedPurchase: true,
        date: "2026-02-10T10:00:00Z",
      },
      {
        id: "rev_2",
        productId: "prod_test_1",
        productTitle: "Oslo Architectural Sofa",
        authorName: "Marcus T.",
        rating: 3,
        title: "Firm cushions",
        content: "Took a week to soften.",
        verifiedPurchase: false,
        date: "2026-02-12T10:00:00Z",
      },
    ];
    vi.mocked(api.getProductReviews).mockResolvedValue(realReviews);
    const onLoaded = vi.fn();

    render(
      <ReviewSection
        productId="prod_test_1"
        productTitle="Oslo Architectural Sofa"
        onReviewsLoaded={onLoaded}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/4\.0/)).toBeInTheDocument();
    });
    expect(screen.getByText(/Based on 2 reviews/i)).toBeInTheDocument();
    expect(screen.getAllByText("Verified Purchase")).toHaveLength(1);
    expect(onLoaded).toHaveBeenCalledWith({ count: 2, averageRating: 4 });
  });
});

describe("ProductDetailPage Integration & Responsive Layout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    window.scrollTo = vi.fn();

    vi.mocked(api.getProductReviews).mockResolvedValue([]);
    vi.mocked(api.getSellerProfile).mockResolvedValue({
      id: "seller_nordic",
      userId: "u_seller",
      businessName: "Nordic Timber Atelier",
      artisanStory: "Crafting heirloom seating in Copenhagen since 1998.",
      workshopLocation: "Copenhagen, Denmark",
      establishedYear: 1998,
      commissionRate: 0.15,
      isVerified: true,
      activeProductsCount: 12,
      totalOrdersCount: 420,
      totalRevenue: 980000,
      averageRating: 4.9,
      payoutStatus: "active",
    });

    vi.mocked(api.getRelatedProducts).mockResolvedValue([mockRelatedProduct]);
    vi.mocked(api.getProducts).mockResolvedValue({
      items: [mockProduct, mockRelatedProduct],
      total: 2,
      page: 1,
      totalPages: 1,
    });

    useCartStore.setState({
      items: [],
      addItem: vi.fn().mockResolvedValue(undefined),
    } as never);
    useWishlistStore.setState({
      items: [],
      toggleWishlist: vi.fn().mockReturnValue(true),
    } as never);
    useAuthStore.setState({
      currentUser: {
        id: "u_buyer",
        email: "buyer@example.com",
        fullName: "Test Buyer",
        role: "customer",
        createdAt: "2026-01-01T00:00:00Z",
      },
    } as never);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders full editorial PDP, updates variant/quantity/delivery, adds to bag, and toggles accordion", async () => {
    render(
      <ProductDetailPage
        product={mockProduct}
        onNavigateHome={vi.fn()}
        onNavigateCatalog={vi.fn()}
        onSelectRelated={vi.fn()}
      />
    );

    // Compact breadcrumb
    const breadcrumb = screen.getByRole("navigation", { name: /Breadcrumb/i });
    expect(within(breadcrumb).getByText("Home")).toBeInTheDocument();
    expect(within(breadcrumb).getByText("Furniture")).toBeInTheDocument();
    expect(within(breadcrumb).getByText("Sofas")).toBeInTheDocument();

    // Syncs 0 reviews honestly (does not render product.rating 4.9)
    await waitFor(() => {
      expect(screen.getAllByText("No reviews yet").length).toBeGreaterThanOrEqual(1);
    });

    // Workshop attribution from real API
    await waitFor(() => {
      expect(screen.getByText("Copenhagen, Denmark")).toBeInTheDocument();
    });

    // Switch variant to Ivory Boucle (+250 => $2,700)
    const variantRadios = screen.getAllByRole("radio");
    fireEvent.click(variantRadios[1]); // Ivory Boucle
    expect(screen.getByText(/FV-BCL-02/)).toBeInTheDocument();
    expect(screen.getAllByText("$2,700").length).toBeGreaterThanOrEqual(1);

    // Increment quantity and verify Add to Bag calls store
    const incBtn = screen.getByRole("button", { name: /Increase quantity/i });
    fireEvent.click(incBtn);
    const addToBagBtns = screen.getAllByRole("button", { name: /Add to Bag/i });
    fireEvent.click(addToBagBtns[0]);

    await waitFor(() => {
      expect(useCartStore.getState().addItem).toHaveBeenCalledWith(
        expect.objectContaining({
          productId: "prod_test_1",
          variantId: "var_boucle",
          unitPrice: 2700,
          quantity: 2,
        })
      );
    });

    // Wishlist toggle
    const saveBtn = screen.getByRole("button", { name: /Save to wishlist/i });
    expect(saveBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(saveBtn);
    await waitFor(() => {
      expect(useWishlistStore.getState().toggleWishlist).toHaveBeenCalledWith(mockProduct);
    });

    // Accordion toggle
    const materialsAccordion = screen.getByRole("button", {
      name: /Materials & Finishes/i,
    });
    expect(materialsAccordion).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(materialsAccordion);
    expect(materialsAccordion).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/85% Belgian Linen/i)).toBeInTheDocument();

    // Related products section
    await waitFor(() => {
      expect(screen.getByText("Complete the Space")).toBeInTheDocument();
      expect(screen.getByText("Kyoto Travertine Plinth")).toBeInTheDocument();
    });

    // Recently viewed persisted in localStorage
    const stored = JSON.parse(localStorage.getItem("furniview_recently_viewed") || "[]");
    expect(stored.map((p: Product) => p.id)).toContain("prod_test_1");
  });

  it.each([375, 768, 1280, 1920])("renders cleanly at %ipx viewport width", async (width) => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: width,
    });
    window.dispatchEvent(new Event("resize"));

    const { container } = render(
      <ProductDetailPage
        product={mockProduct}
        onNavigateHome={vi.fn()}
        onNavigateCatalog={vi.fn()}
        onSelectRelated={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Product Details & Craftsmanship/i)).toBeInTheDocument();
    });
    expect(container.querySelector("h1")).toHaveTextContent("Oslo Architectural Sofa");
  });
});
