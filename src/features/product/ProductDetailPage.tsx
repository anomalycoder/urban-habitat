import { useState, useEffect } from "react";
import { Product, ProductVariant, DeliveryTier } from "@/types";
import { api } from "@/services/api";
import { useCartStore } from "@/stores/cartStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useToastStore } from "@/stores/toastStore";
import { formatCurrency } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ProductGallery } from "./ProductGallery";
import { SwatchPicker } from "./SwatchPicker";
import { DimensionViewer } from "./DimensionViewer";
import { DeliveryTierSelector } from "./DeliveryTierSelector";
import { ReviewSection } from "./ReviewSection";
import { ProductCard } from "@/features/catalog/ProductCard";
import {
  Heart,
  ShoppingBag,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Store,
  Check,
} from "lucide-react";

interface ProductDetailPageProps {
  product: Product;
  onNavigateHome: () => void;
  onNavigateCatalog: () => void;
  onSelectRelated: (product: Product) => void;
}

export function ProductDetailPage({
  product,
  onNavigateHome,
  onNavigateCatalog,
  onSelectRelated,
}: ProductDetailPageProps) {
  const { addItem, deliveryTier, setDeliveryTier } = useCartStore();
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const { addToast } = useToastStore();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0] || {}
  );
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [activeTab, setActiveTab] = useState<"craft" | "care" | "warranty" | "freight">("craft");

  // Keep variant updated if product changes
  useEffect(() => {
    setSelectedVariant(product.variants[0] || {});
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: "smooth" });

    api.getRelatedProducts(product.id).then(setRelatedProducts);
  }, [product]);

  const isWishlisted = isInWishlist(product.id);
  const currentPrice = product.basePrice + (selectedVariant?.priceAdjustment || 0);

  const handleAddToCart = () => {
    if (!selectedVariant) return;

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
      thumbnail: selectedVariant.images.hero,
      dimensions: product.dimensions,
      requiresFreight: product.requiresFreight,
      sellerName: product.sellerName,
    });

    addToast({
      type: "success",
      title: "Added to Bag",
      description: `${quantity}× ${product.title} in ${selectedVariant.colorName}`,
    });
  };

  const handleToggleWishlist = () => {
    const added = toggleWishlist(product);
    addToast({
      type: "info",
      title: added ? "Saved to Project Wishlist" : "Removed from Wishlist",
      description: product.title,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: "Home", onClick: onNavigateHome },
          { label: "Catalog", onClick: onNavigateCatalog },
          { label: product.roomCategory, onClick: onNavigateCatalog },
          { label: product.title, active: true },
        ]}
      />

      {/* Primary Section: 2-Column Split Gallery & Purchase Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Column (7 cols): Interactive Gallery */}
        <div className="lg:col-span-7">
          <ProductGallery
            variant={selectedVariant}
            title={product.title}
          />
        </div>

        {/* Right Column (5 cols): Sticky Specifications & Action Panel */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
          {/* Header Metadata */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-semibold text-terracotta">
                By {product.sellerName}
              </span>
              <span className="text-stone-300">•</span>
              <span className="text-[11px] uppercase tracking-wider text-stone-muted">
                SKU: {selectedVariant?.sku}
              </span>
              {product.badges?.map((b) => (
                <Badge key={b} variant="dark">
                  {b}
                </Badge>
              ))}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl text-charcoal font-normal leading-tight">
              {product.title}
            </h1>

            <p className="text-xs text-stone-muted leading-relaxed font-sans">
              {product.tagline}
            </p>

            {/* Rating Stars */}
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-charcoal">
                ★ {product.rating.toFixed(1)}
              </span>
              <span className="text-stone-muted underline cursor-pointer">
                ({product.reviewCount} verified architectural reviews)
              </span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="flex items-baseline gap-3 pt-2 border-t border-border">
            <span className="text-3xl font-semibold text-charcoal">
              {formatCurrency(currentPrice)}
            </span>
            {product.originalPrice && (
              <span className="text-base text-stone-muted line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
            {product.originalPrice && (
              <Badge variant="terracotta">
                Save {Math.round(((product.originalPrice - product.basePrice) / product.originalPrice) * 100)}%
              </Badge>
            )}
          </div>

          {/* Finish & Fabric Swatches */}
          <div className="pt-2 border-t border-border">
            <SwatchPicker
              variants={product.variants}
              selectedVariantId={selectedVariant?.id}
              onSelectVariant={setSelectedVariant}
              rubCount={product.materials.martindaleRubCount}
            />
          </div>

          {/* Quantity & CTA Units */}
          <div className="space-y-3 pt-4 border-t border-border">
            <div className="flex items-center gap-4">
              {/* Quantity selector */}
              <div className="flex items-center border border-border rounded-sm bg-white h-12 px-3 gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="text-stone-muted hover:text-charcoal font-semibold text-sm"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="font-semibold text-xs text-charcoal min-w-[16px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="text-stone-muted hover:text-charcoal font-semibold text-sm"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              {/* Primary Add to Bag */}
              <Button
                variant="primary"
                size="lg"
                className="flex-1 flex items-center justify-center gap-2"
                onClick={handleAddToCart}
              >
                <ShoppingBag className="h-4 w-4" />
                Commission Piece • {formatCurrency(currentPrice * quantity)}
              </Button>

              {/* Wishlist Button */}
              <button
                onClick={handleToggleWishlist}
                aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
                className={`h-12 w-12 rounded-sm border flex items-center justify-center transition-colors ${
                  isWishlisted
                    ? "border-terracotta bg-terracotta/5 text-terracotta"
                    : "border-border hover:border-charcoal text-charcoal bg-white"
                }`}
              >
                <Heart
                  className={`h-5 w-5 ${
                    isWishlisted ? "fill-terracotta text-terracotta" : "stroke-current"
                  }`}
                />
              </button>
            </div>

            {/* In-Stock or Lead Time pill */}
            <div className="flex items-center justify-between text-xs text-stone-muted bg-parchment p-3 rounded-sm border border-border">
              <span>Estimated Workshop Dispatch:</span>
              <strong className="text-charcoal">
                {product.leadTimeWeeks <= 1
                  ? "Ready to Ship (In Stock)"
                  : `Made to Order (${product.leadTimeWeeks} Weeks Lead Time)`}
              </strong>
            </div>
          </div>

          {/* Freight Logistics Selection */}
          <div className="pt-2 border-t border-border">
            <DeliveryTierSelector
              selectedTier={deliveryTier}
              onSelectTier={setDeliveryTier}
              orderSubtotal={currentPrice * quantity}
            />
          </div>

          {/* Artisan Profile Teaser */}
          <div className="bg-white p-4 rounded-sm border border-border flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-parchment border border-border flex items-center justify-center text-charcoal shrink-0">
              <Store className="h-5 w-5 text-terracotta" />
            </div>
            <div className="flex-1 min-w-0">
              <h5 className="text-xs font-semibold text-charcoal truncate">
                {product.sellerName}
              </h5>
              <p className="text-[11px] text-stone-muted">
                Verified Master Workshop • European Timber Guild
              </p>
            </div>
            <Badge variant="stone">Verified</Badge>
          </div>
        </div>
      </div>

      {/* Middle Section: Spatial Clearance & Isometric Diagrams */}
      <div className="space-y-6">
        <DimensionViewer dimensions={product.dimensions} />
      </div>

      {/* Deep Specification Tabs (Craft, Care, Warranty, Logistics) */}
      <div className="bg-white border border-border rounded-sm overflow-hidden">
        <div className="flex border-b border-border bg-parchment/60 overflow-x-auto">
          {[
            { id: "craft", label: "Joinery & Craftsmanship" },
            { id: "care", label: "Material Composition & Care" },
            { id: "warranty", label: "30-Day In-Home Guarantee" },
            { id: "freight", label: "White-Glove Freight Logistics" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-4 text-xs uppercase tracking-wider font-semibold whitespace-nowrap transition-colors border-b-2 -mb-px ${
                activeTab === tab.id
                  ? "border-charcoal text-charcoal bg-white"
                  : "border-transparent text-stone-muted hover:text-charcoal"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 sm:p-8 text-xs text-charcoal space-y-4">
          {activeTab === "craft" && (
            <div className="space-y-3 leading-relaxed max-w-3xl">
              <h4 className="font-serif text-lg text-charcoal">
                Architectural Timber Joinery & Structural Integrity
              </h4>
              <p className="text-stone-muted">
                Primary Structural Material: <strong>{product.materials.primaryMaterial}</strong>.
                {product.materials.secondaryMaterial && ` Finished with ${product.materials.secondaryMaterial}.`}
              </p>
              <p className="text-stone-muted">
                Frame components are kiln-dried to 6–8% moisture equilibrium to eliminate structural bowing or joint creaking over seasonal humidity shifts. Assembled using double mortise-and-tenon interlocking dowels.
              </p>
              {product.materials.sustainabilityCert && (
                <div className="flex items-center gap-2 text-emerald-800 bg-emerald-50 p-2.5 rounded-sm border border-emerald-200">
                  <Check className="h-4 w-4" />
                  <span>Sustainability Disclosure: {product.materials.sustainabilityCert}</span>
                </div>
              )}
            </div>
          )}

          {activeTab === "care" && (
            <div className="space-y-3 leading-relaxed max-w-3xl">
              <h4 className="font-serif text-lg text-charcoal">
                Upholstery Care & Wood Finish Preservation
              </h4>
              <p className="text-stone-muted">
                Fabric Composition: <strong>{product.materials.upholsteryComposition || "Natural tactile weave"}</strong>.
              </p>
              <p className="text-stone-muted">
                For fabric dusting, vacuum gently with a soft brush attachment. For localized stains, blot immediately with an un-dyed absorbent linen cloth using solvent-based mineral cleaners. Avoid direct continuous UV exposure near skylights.
              </p>
              <p className="text-stone-muted">
                Timber Finish: <strong>{product.materials.woodFinish || "Organic Wax Oil"}</strong>. Re-buff annually with pure beeswax balm to nourish wood pores.
              </p>
            </div>
          )}

          {activeTab === "warranty" && (
            <div className="space-y-3 leading-relaxed max-w-3xl">
              <h4 className="font-serif text-lg text-charcoal">
                The 30-Day Residential In-Home Trial
              </h4>
              <p className="text-stone-muted">
                Live with the piece in your space for 30 days. Test its proportions, tactile comfort, and harmony with your natural lighting. If the piece does not resonate with your architecture, our white-glove team will arrange pickup with a full refund.
              </p>
              <p className="text-stone-muted">
                All structural hardwood frames carry a 10-year generational warranty against joint separation or craftsmanship defects.
              </p>
            </div>
          )}

          {activeTab === "freight" && (
            <div className="space-y-3 leading-relaxed max-w-3xl">
              <h4 className="font-serif text-lg text-charcoal">
                White-Glove Inside Placement Protocol
              </h4>
              <p className="text-stone-muted">
                Furniture shipments are transported via dedicated liftgate carriers (CEVA Logistics or FragilePAK). The carrier contacts you 48 hours in advance to schedule a 2-hour delivery appointment window.
              </p>
              <p className="text-stone-muted">
                Our team carries the crate inside, unpacks the piece, levels legs on uneven flooring, inspects hardware joints, and removes all pallets and protective wrap.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Verified Client Impressions & Reviews Section */}
      <ReviewSection
        productId={product.id}
        productTitle={product.title}
        rating={product.rating}
        reviewCount={product.reviewCount}
      />

      {/* Related Products Carousel / Grid */}
      {relatedProducts.length > 0 && (
        <section className="space-y-8 pt-8 border-t border-border">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
                Harmonious Curation
              </span>
              <h3 className="font-serif text-2xl text-charcoal font-normal mt-0.5">
                Coordinates with this Piece
              </h3>
            </div>
            <button
              onClick={onNavigateCatalog}
              className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-terracotta"
            >
              View Room Collection →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                onSelect={onSelectRelated}
                onQuickView={() => {}}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
