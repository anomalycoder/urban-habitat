import { useState, useEffect, useRef } from "react";
import { Product, ProductVariant, SellerProfile } from "@/types";
import { api } from "@/services/api";
import { useCartStore } from "@/stores/cartStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useToastStore } from "@/stores/toastStore";
import { formatCurrency } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { ProductGallery } from "./ProductGallery";
import { SwatchPicker } from "./SwatchPicker";
import { DimensionViewer } from "./DimensionViewer";
import { DeliveryTierSelector } from "./DeliveryTierSelector";
import { ReviewSection } from "./ReviewSection";
import { ProductCard } from "@/features/catalog/ProductCard";
import { QuickViewModal } from "@/features/catalog/QuickViewModal";
import {
  Heart,
  ShoppingBag,
  ChevronDown,
  Store,
  CheckCircle2,
  Layers,
  Hammer,
  Ruler,
  Shield,
  ArrowRight,
  Minus,
  Plus,
} from "lucide-react";

interface ProductDetailPageProps {
  product: Product;
  onNavigateHome: () => void;
  onNavigateCatalog: () => void;
  onSelectRelated: (product: Product) => void;
}

const RECENTLY_VIEWED_KEY = "furniview_recently_viewed";

function getRestrainedImageBadge(product: Product): string | null {
  const badges = product.badges || [];
  if (badges.some((b) => b.toLowerCase().includes("best"))) return "Bestseller";
  if (badges.some((b) => b.toLowerCase().includes("new"))) return "New Arrival";
  if (badges.some((b) => b.toLowerCase().includes("limited"))) return "Limited Edition";
  return null;
}

export function ProductDetailPage({
  product,
  onNavigateHome,
  onNavigateCatalog,
  onSelectRelated,
}: ProductDetailPageProps) {
  const { addItem, deliveryTier, setDeliveryTier, shippingFee } = useCartStore();
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const { addToast } = useToastStore();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0] || ({} as ProductVariant)
  );
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [reviewSummary, setReviewSummary] = useState<{
    count: number;
    averageRating: number;
  } | null>(null);

  // Accordion state for Product Details & Craftsmanship
  const [openAccordion, setOpenAccordion] = useState<string>("overview");
  const [showMobileStickyCta, setShowMobileStickyCta] = useState(false);
  const primaryPurchaseRef = useRef<HTMLDivElement>(null);

  // Sync state when product changes
  useEffect(() => {
    setSelectedVariant(product.variants[0] || ({} as ProductVariant));
    setQuantity(1);
    setReviewSummary(null);
    window.scrollTo({ top: 0, behavior: "smooth" });

    api.getRelatedProducts(product.id).then((items) => {
      setRelatedProducts(items.filter((p) => p.id !== product.id).slice(0, 4));
    });
    api.getSellerProfile(product.sellerId).then(setSellerProfile);

    // Record & load Recently Viewed products cleanly in localStorage
    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(RECENTLY_VIEWED_KEY);
        const existing: Product[] = raw ? JSON.parse(raw) : [];
        setRecentlyViewed(existing.filter((p) => p.id !== product.id).slice(0, 4));
        const updated = [product, ...existing.filter((p) => p.id !== product.id)].slice(0, 6);
        window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
      } catch {
        setRecentlyViewed([]);
      }
    }
  }, [product]);

  // Observe primary purchase CTA to toggle restrained mobile sticky bar cleanly
  useEffect(() => {
    const el = primaryPurchaseRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setShowMobileStickyCta(!entry.isIntersecting);
      },
      { threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [product.id]);

  const availableStock = selectedVariant
    ? Math.max(0, selectedVariant.stockQuantity - selectedVariant.reservedQuantity)
    : 0;
  const isOutOfStock = availableStock <= 0;
  const isWishlisted = isInWishlist(product.id);
  const currentPrice = product.basePrice + (selectedVariant?.priceAdjustment || 0);
  const hasDiscount = Boolean(product.originalPrice && product.originalPrice > currentPrice);
  const discountPercent =
    hasDiscount && product.originalPrice
      ? Math.round(((product.originalPrice - currentPrice) / product.originalPrice) * 100)
      : 0;

  // Clamp quantity when switching to a variant with lower stock
  useEffect(() => {
    if (availableStock > 0 && quantity > availableStock) {
      setQuantity(availableStock);
    }
  }, [availableStock, quantity]);

  const handleAddToCart = () => {
    if (!selectedVariant || isOutOfStock) return;

    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      title: product.title,
      slug: product.slug,
      colorName: selectedVariant.colorName,
      hexColor: selectedVariant.hexColor,
      fabricName: selectedVariant.fabricName,
      unitPrice: currentPrice,
      quantity,
      availableStock,
      inStock: true,
      thumbnail: selectedVariant.images.hero,
      dimensions: product.dimensions,
      requiresFreight: product.requiresFreight,
      sellerName: product.sellerName,
    });

    addToast({
      type: "success",
      title: "Added to Bag",
      description: `${quantity} × ${product.title} (${selectedVariant.colorName})`,
    });
  };

  const handleToggleWishlist = () => {
    const added = toggleWishlist(product);
    addToast({
      type: "info",
      title: added ? "Saved to Wishlist" : "Removed from Wishlist",
      description: product.title,
    });
  };

  const scrollToReviews = () => {
    const el = document.getElementById("reviews-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // Build 3-4 real product highlights strictly from product data
  const highlights = [
    {
      icon: Layers,
      label: product.materials.primaryMaterial,
    },
    product.materials.joinery
      ? { icon: Hammer, label: product.materials.joinery }
      : null,
    product.materials.secondaryMaterial
      ? { icon: Shield, label: product.materials.secondaryMaterial }
      : product.materials.woodFinish
      ? { icon: Shield, label: product.materials.woodFinish }
      : null,
    {
      icon: Ruler,
      label: `${product.dimensions.width}" W × ${product.dimensions.depth}" D × ${product.dimensions.height}" H`,
    },
  ].filter(Boolean) as { icon: typeof Layers; label: string }[];

  const categoryLabel =
    product.category.charAt(0).toUpperCase() + product.category.slice(1);

  const accordionSections = [
    {
      id: "overview",
      title: "Overview",
      body: product.description,
    },
    {
      id: "materials",
      title: "Materials & Finishes",
      body: [
        `Primary Material: ${product.materials.primaryMaterial}.`,
        product.materials.secondaryMaterial
          ? `Secondary Material: ${product.materials.secondaryMaterial}.`
          : null,
        product.materials.upholsteryComposition
          ? `Upholstery: ${product.materials.upholsteryComposition}.`
          : null,
        product.materials.martindaleRubCount
          ? `Durability: ${product.materials.martindaleRubCount.toLocaleString()} Martindale rubs.`
          : null,
        product.materials.woodFinish
          ? `Finish: ${product.materials.woodFinish}.`
          : null,
      ]
        .filter(Boolean)
        .join(" "),
    },
    {
      id: "craftsmanship",
      title: "Construction & Craftsmanship",
      body: [
        product.materials.joinery
          ? `Joinery: ${product.materials.joinery}.`
          : "Constructed using kiln-dried structural joinery.",
        product.materials.sustainabilityCert
          ? `Material Sourcing: ${product.materials.sustainabilityCert}.`
          : null,
        `Crafted by ${product.sellerName}.`,
      ]
        .filter(Boolean)
        .join(" "),
    },
    {
      id: "care",
      title: "Care Instructions",
      body: product.materials.upholsteryComposition
        ? "Dust upholstery gently with a soft vacuum brush and blot spills immediately using an undyed absorbent cloth. Avoid prolonged direct sunlight."
        : "Wipe timber and stone surfaces with a slightly damp soft cloth and dry immediately. Avoid harsh abrasive cleaners.",
    },
    {
      id: "assembly",
      title: "Assembly Information",
      body: product.requiresFreight
        ? "Delivered by freight carrier. Select White-Glove Delivery at checkout if in-room assembly and packaging removal are desired."
        : "Ships via parcel carrier with minimal or no assembly required.",
    },
    {
      id: "warranty",
      title: "Warranty & Returns",
      body: "Eligible for return pickup after delivery from your Orders page. Structural craftsmanship defects are covered under studio warranty.",
    },
    {
      id: "delivery",
      title: "Delivery Information",
      body: `Estimated workshop dispatch: ${
        product.leadTimeWeeks <= 1
          ? "3–5 business days"
          : `${product.leadTimeWeeks} weeks`
      }. Freight transit windows (3–8 business days depending on tier) begin once dispatched.`,
    },
  ];

  // Distinct diagram image only if it differs from hero
  const distinctDiagram =
    selectedVariant?.images?.dimensionDiagram &&
    selectedVariant.images.dimensionDiagram !== selectedVariant.images.hero
      ? selectedVariant.images.dimensionDiagram
      : undefined;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-12 sm:space-y-16 pb-24 lg:pb-16">
      {/* 1. Compact Breadcrumb */}
      <Breadcrumbs
        items={[
          { label: "Home", onClick: onNavigateHome },
          { label: "Furniture", onClick: onNavigateCatalog },
          { label: categoryLabel, onClick: onNavigateCatalog },
          { label: product.title, active: true },
        ]}
      />

      {/* 2. Main Two-Column Experience (58% Gallery / 42% Purchase Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column (~58% width): Gallery */}
        <div className="lg:col-span-7">
          <ProductGallery
            variant={selectedVariant}
            title={product.title}
            badgeLabel={getRestrainedImageBadge(product)}
          />
        </div>

        {/* Right Column (~42% width): Calm, Structured Purchase Panel */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
          {/* A. Product Identity */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-muted">
              <span className="font-medium text-charcoal/80">
                {product.sellerName}
              </span>
              {selectedVariant?.sku && (
                <span className="text-[11px] font-mono text-stone-muted">
                  SKU {selectedVariant.sku}
                </span>
              )}
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl text-charcoal font-normal leading-snug">
              {product.title}
            </h1>

            <p className="text-xs sm:text-sm font-body text-stone-muted leading-relaxed">
              {product.tagline}
            </p>

            {/* Genuine Synced Rating & Review Link */}
            <div className="pt-0.5">
              {reviewSummary && reviewSummary.count > 0 ? (
                <button
                  type="button"
                  onClick={scrollToReviews}
                  className="inline-flex items-center gap-1.5 text-xs text-charcoal hover:text-terracotta transition-colors"
                >
                  <span className="font-semibold">
                    ★ {reviewSummary.averageRating.toFixed(1)}
                  </span>
                  <span className="text-stone-muted underline underline-offset-2">
                    ({reviewSummary.count}{" "}
                    {reviewSummary.count === 1 ? "review" : "reviews"})
                  </span>
                </button>
              ) : reviewSummary && reviewSummary.count === 0 ? (
                <button
                  type="button"
                  onClick={scrollToReviews}
                  className="text-xs text-stone-muted hover:text-charcoal underline underline-offset-2 transition-colors"
                >
                  No reviews yet
                </button>
              ) : null}
            </div>
          </div>

          {/* B. Pricing */}
          <div className="pt-4 border-t border-border space-y-1">
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-semibold text-charcoal">
                {formatCurrency(currentPrice)}
              </span>
              {hasDiscount && product.originalPrice && (
                <>
                  <span className="text-sm text-stone-muted line-through">
                    {formatCurrency(product.originalPrice)}
                  </span>
                  <span className="text-xs font-medium text-terracotta-dark">
                    Save {discountPercent}%
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-stone-muted font-body">
              Applicable tax calculated at checkout
            </p>
          </div>

          {/* C. Product Variants */}
          <div className="pt-4 border-t border-border">
            <SwatchPicker
              variants={product.variants}
              selectedVariantId={selectedVariant?.id}
              onSelectVariant={setSelectedVariant}
              rubCount={product.materials.martindaleRubCount}
            />
          </div>

          {/* D, E, F, G. Quantity, Primary Add to Bag, Wishlist & Dispatch */}
          <div ref={primaryPurchaseRef} className="space-y-3 pt-4 border-t border-border">
            <div className="flex items-center justify-between text-xs text-stone-muted">
              <span>
                {isOutOfStock
                  ? "Currently out of stock in this finish"
                  : availableStock <= 3
                  ? `In stock — Only ${availableStock} remaining`
                  : "In stock"}
              </span>
            </div>

            <div className="flex items-stretch gap-3">
              {/* Compact Quantity Control */}
              <div className="inline-flex items-center border border-border rounded-sm bg-white h-12">
                <button
                  type="button"
                  disabled={quantity <= 1 || isOutOfStock}
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-full flex items-center justify-center text-stone-muted hover:text-charcoal disabled:opacity-40 transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5 stroke-[1.75]" />
                </button>
                <span
                  className="w-8 text-center text-xs font-semibold text-charcoal"
                  aria-label={`Quantity ${quantity}`}
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= availableStock || isOutOfStock}
                  onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                  className="w-10 h-full flex items-center justify-center text-stone-muted hover:text-charcoal disabled:opacity-40 transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5 stroke-[1.75]" />
                </button>
              </div>

              {/* Primary Action */}
              <Button
                type="button"
                variant="primary"
                size="lg"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="flex-1 h-12 gap-2"
              >
                <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
                <span>{isOutOfStock ? "Out of Stock" : "Add to Bag"}</span>
              </Button>

              {/* Secondary Wishlist Action */}
              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-pressed={isWishlisted}
                aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
                title={isWishlisted ? "Saved to Wishlist" : "Save to Wishlist"}
                className={`h-12 px-3.5 rounded-sm border inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors ${
                  isWishlisted
                    ? "border-terracotta bg-parchment text-terracotta-dark"
                    : "border-border hover:border-charcoal text-charcoal bg-white"
                }`}
              >
                <Heart
                  className={`h-4 w-4 stroke-[1.5] ${
                    isWishlisted ? "fill-terracotta text-terracotta" : "stroke-current"
                  }`}
                />
                <span className="hidden sm:inline">
                  {isWishlisted ? "Saved" : "Save"}
                </span>
              </button>
            </div>

            {/* Dispatch Timing (Separated from Freight Delivery Time) */}
            <div className="bg-parchment px-3.5 py-2.5 rounded-sm border border-border text-xs text-charcoal">
              {product.leadTimeWeeks <= 1 && !isOutOfStock
                ? "In Stock — Estimated dispatch in 3–5 business days"
                : `Made to Order — Estimated dispatch in ${product.leadTimeWeeks} ${
                    product.leadTimeWeeks === 1 ? "week" : "weeks"
                  }`}
            </div>
          </div>

          {/* Delivery Options */}
          <div className="pt-4 border-t border-border space-y-3">
            <DeliveryTierSelector
              selectedTier={deliveryTier}
              onSelectTier={setDeliveryTier}
              orderSubtotal={currentPrice * quantity}
            />
            <div className="flex items-center justify-between text-xs text-stone-muted pt-1">
              <span>Estimated subtotal + selected delivery:</span>
              <span className="font-semibold text-charcoal">
                {formatCurrency(currentPrice * quantity + shippingFee())}
              </span>
            </div>
          </div>

          {/* Compact Workshop / Seller Attribution */}
          <div className="pt-4 border-t border-border">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-parchment border border-border flex items-center justify-center text-charcoal shrink-0 mt-0.5">
                <Store className="h-4 w-4 text-charcoal stroke-[1.5]" />
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-charcoal">
                    {sellerProfile?.businessName || product.sellerName}
                  </span>
                  {sellerProfile?.isVerified && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-stone-muted">
                      <CheckCircle2 className="h-3 w-3 text-charcoal" />
                      <span>Verified Workshop</span>
                    </span>
                  )}
                </div>
                {sellerProfile?.workshopLocation && (
                  <p className="text-[11px] text-stone-muted">
                    {sellerProfile.workshopLocation}
                  </p>
                )}
                {sellerProfile?.artisanStory && (
                  <p className="text-[11px] font-body text-stone-muted line-clamp-2 leading-relaxed">
                    {sellerProfile.artisanStory}
                  </p>
                )}
                <button
                  type="button"
                  onClick={onNavigateCatalog}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-charcoal hover:text-terracotta underline underline-offset-4 pt-0.5"
                >
                  <span>View Workshop Pieces</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Product Highlights */}
      <section aria-label="Product highlights" className="border-y border-border py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {highlights.map((h, i) => {
            const Icon = h.icon;
            return (
              <div key={i} className="flex items-center gap-3">
                <Icon className="h-4 w-4 text-terracotta-dark stroke-[1.5] shrink-0" />
                <span className="text-xs sm:text-sm font-body text-charcoal">
                  {h.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Dimensions and Spatial Fit */}
      <DimensionViewer
        dimensions={product.dimensions}
        diagramUrl={distinctDiagram}
        productTitle={product.title}
      />

      {/* 5. Product Details & Craftsmanship (Accessible Accordions) */}
      <section aria-labelledby="details-heading" className="space-y-4">
        <div className="border-b border-border pb-3">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
            Specifications &amp; Care
          </span>
          <h2
            id="details-heading"
            className="font-serif text-xl sm:text-2xl text-charcoal font-normal mt-0.5"
          >
            Product Details &amp; Craftsmanship
          </h2>
        </div>

        <div className="bg-white border border-border rounded-sm divide-y divide-border">
          {accordionSections.map((sec) => {
            const isOpen = openAccordion === sec.id;
            return (
              <div key={sec.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`panel-${sec.id}`}
                  onClick={() => setOpenAccordion(isOpen ? "" : sec.id)}
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-parchment/40 transition-colors"
                >
                  <span className="text-xs sm:text-sm font-medium text-charcoal">
                    {sec.title}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-stone-muted stroke-[1.5] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div
                    id={`panel-${sec.id}`}
                    className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm font-body text-stone-muted leading-relaxed max-w-3xl"
                  >
                    {sec.body}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Customer Reviews */}
      <ReviewSection
        productId={product.id}
        productTitle={product.title}
        onReviewsLoaded={setReviewSummary}
      />

      {/* 7. Related Products */}
      {relatedProducts.length > 0 && (
        <section
          aria-labelledby="related-heading"
          className="space-y-6 pt-10 border-t border-border"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2
                id="related-heading"
                className="font-serif text-2xl text-charcoal font-normal"
              >
                Complete the Space
              </h2>
              <p className="text-xs sm:text-sm font-body text-stone-muted mt-0.5">
                Pieces selected to complement this design.
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateCatalog}
              className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-terracotta inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              <span>Browse Collection</span>
              <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                onSelect={onSelectRelated}
                onQuickView={(p) => setQuickViewProduct(p)}
              />
            ))}
          </div>
        </section>
      )}

      {/* 8. Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section
          aria-labelledby="recent-heading"
          className="space-y-6 pt-10 border-t border-border"
        >
          <h2
            id="recent-heading"
            className="font-serif text-xl sm:text-2xl text-charcoal font-normal"
          >
            Recently Viewed
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentlyViewed.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onSelect={onSelectRelated}
                onQuickView={(p) => setQuickViewProduct(p)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Restrained Mobile Sticky Add-to-Bag Bar */}
      {showMobileStickyCta && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-border px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-charcoal truncate">{product.title}</p>
            <p className="text-xs font-semibold text-charcoal">
              {formatCurrency(currentPrice)}
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="shrink-0 px-5"
          >
            {isOutOfStock ? "Out of Stock" : "Add to Bag"}
          </Button>
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onViewFullDetails={(p) => {
          setQuickViewProduct(null);
          onSelectRelated(p);
        }}
      />
    </div>
  );
}
