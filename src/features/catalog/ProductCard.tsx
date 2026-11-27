import React, { useState } from "react";
import { Heart, Eye, ShoppingBag, Tag } from "lucide-react";
import { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useCartStore } from "@/stores/cartStore";
import { useToastStore } from "@/stores/toastStore";
import { Badge } from "@/components/ui/Badge";

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onQuickView: (product: Product) => void;
  layout?: "grid" | "list";
}

function getRestrainedBadge(
  product: Product,
  currentPrice: number
): { label: string; variant: "neutral" | "terracotta" | "dark" } | null {
  const hasRealDiscount = Boolean(product.originalPrice && product.originalPrice > currentPrice);
  const rawBadges = product.badges || [];

  if (rawBadges.some((b) => b.toLowerCase().includes("ready to ship"))) {
    return { label: "Ready to Ship", variant: "dark" };
  }
  if (hasRealDiscount) {
    return { label: "Limited Offer", variant: "terracotta" };
  }
  if (rawBadges.some((b) => b.toLowerCase().includes("new"))) {
    return { label: "New Arrival", variant: "dark" };
  }
  if (rawBadges.some((b) => b.toLowerCase().includes("best"))) {
    return { label: "Best Seller", variant: "dark" };
  }
  if (rawBadges.length > 0) {
    return { label: rawBadges[0], variant: "neutral" };
  }
  return null;
}

export function ProductCard({
  product,
  onSelect,
  onQuickView,
  layout = "grid",
}: ProductCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const { addItem } = useCartStore();
  const { addToast } = useToastStore();

  const [activeVariantIndex, setActiveVariantIndex] = useState(0);

  const activeVariant = product.variants[activeVariantIndex] || product.variants[0];
  const isWishlisted = isInWishlist(product.id);

  const heroImage = activeVariant?.images?.hero || "/product-sofa-1.jpg";
  const secondaryImage =
    activeVariant?.images?.alternateAngle &&
    activeVariant.images.alternateAngle !== heroImage
      ? activeVariant.images.alternateAngle
      : activeVariant?.images?.roomContext &&
        activeVariant.images.roomContext !== heroImage
      ? activeVariant.images.roomContext
      : null;

  const currentPrice = product.basePrice + (activeVariant?.priceAdjustment || 0);
  const hasDiscount = Boolean(product.originalPrice && product.originalPrice > currentPrice);
  const discountPercent =
    hasDiscount && product.originalPrice
      ? Math.round(((product.originalPrice - currentPrice) / product.originalPrice) * 100)
      : 0;

  const badge = getRestrainedBadge(product, currentPrice);
  const hasReviews = product.reviewCount > 0 && product.rating > 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeVariant) return;

    addItem({
      productId: product.id,
      variantId: activeVariant.id,
      title: product.title,
      slug: product.slug,
      colorName: activeVariant.colorName,
      hexColor: activeVariant.hexColor,
      fabricName: activeVariant.fabricName,
      unitPrice: currentPrice,
      quantity: 1,
      thumbnail: activeVariant.images.hero,
      dimensions: product.dimensions,
      requiresFreight: product.requiresFreight,
      sellerName: product.sellerName,
    });

    addToast({
      type: "success",
      title: "Added to Bag",
      description: `${product.title} (${activeVariant.colorName})`,
    });
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const added = toggleWishlist(product);
    addToast({
      type: "info",
      title: added ? "Saved to Wishlist" : "Removed from Wishlist",
      description: product.title,
    });
  };

  if (layout === "list") {
    return (
      <article
        onClick={() => onSelect(product)}
        className="group flex flex-col sm:flex-row gap-5 p-4 bg-white border border-border hover:border-warm-stone-dark rounded-sm cursor-pointer transition-colors"
      >
        <div className="relative aspect-[4/5] sm:w-48 sm:shrink-0 overflow-hidden bg-parchment rounded-sm border border-border/60">
          <img
            src={heroImage}
            alt={`${product.title}${activeVariant ? ` in ${activeVariant.colorName}` : ""}`}
            loading="lazy"
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              if (target.src !== "/product-sofa-1.jpg") {
                target.src = "/product-sofa-1.jpg";
              }
            }}
          />
          {badge && (
            <div className="absolute top-2.5 left-2.5 z-10">
              {badge.variant === "terracotta" ? (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-[10px] uppercase tracking-wider font-semibold bg-white/95 text-terracotta-dark shadow-sm border border-stone-200/90 backdrop-blur-sm select-none">
                  <Tag className="w-3 h-3 text-terracotta-dark stroke-[2.2]" />
                  <span>{discountPercent > 0 ? `${discountPercent}% Offer` : badge.label}</span>
                </span>
              ) : (
                <Badge
                  variant={badge.variant}
                  className="px-2 py-0.5 text-[10px] tracking-[0.1em] font-medium"
                >
                  {badge.label}
                </Badge>
              )}
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col justify-between min-w-0 py-1">
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-serif text-lg text-charcoal group-hover:text-terracotta transition-colors">
                  {product.title}
                </h3>
              </div>
              <div className="text-right shrink-0">
                <span className="text-base font-semibold text-charcoal">
                  {formatCurrency(currentPrice)}
                </span>
                {hasDiscount && product.originalPrice && (
                  <div className="flex items-center justify-end gap-1.5 mt-0.5">
                    {discountPercent > 0 && (
                      <span className="text-[11px] font-medium text-terracotta-dark">
                        Save {discountPercent}%
                      </span>
                    )}
                    <span className="text-xs text-stone-muted line-through">
                      {formatCurrency(product.originalPrice)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <p className="text-xs font-body text-stone-muted line-clamp-2">
              {product.tagline || product.materials.primaryMaterial}
            </p>
            <p className="text-xs text-charcoal/80">
              {product.materials.primaryMaterial}
              {activeVariant ? ` · ${activeVariant.colorName}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-4 border-t border-border/70">
            <div className="flex items-center gap-3">
              {product.variants.length > 1 && (
                <div className="flex items-center gap-1.5">
                  {product.variants.map((v, idx) => (
                    <button
                      type="button"
                      key={v.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveVariantIndex(idx);
                      }}
                      title={v.colorName}
                      aria-label={`Select ${v.colorName} finish`}
                      style={{ backgroundColor: v.hexColor }}
                      className={`w-3.5 h-3.5 rounded-full border transition-transform ${
                        activeVariantIndex === idx
                          ? "ring-1 ring-charcoal ring-offset-1 border-transparent scale-110"
                          : "border-black/20 hover:scale-105"
                      }`}
                    />
                  ))}
                </div>
              )}
              {hasReviews && (
                <span className="text-[11px] font-medium text-charcoal/85">
                  ★ {product.rating.toFixed(1)} ({product.reviewCount})
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleWishlistClick}
                aria-pressed={isWishlisted}
                aria-label={isWishlisted ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
                className="h-9 px-3 rounded-sm border border-border bg-white text-charcoal hover:border-charcoal inline-flex items-center gap-1.5 text-xs transition-colors"
              >
                <Heart
                  className={`h-3.5 w-3.5 stroke-[1.5] ${
                    isWishlisted ? "fill-terracotta text-terracotta" : "stroke-current"
                  }`}
                />
                <span>{isWishlisted ? "Saved" : "Save"}</span>
              </button>
              <button
                type="button"
                onClick={handleQuickAdd}
                className="h-9 px-4 bg-charcoal hover:bg-charcoal/90 text-white text-xs uppercase tracking-wider font-medium rounded-sm inline-flex items-center gap-1.5 transition-colors"
              >
                <ShoppingBag className="h-3.5 w-3.5 stroke-[1.5]" />
                <span>Add to Bag</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => onSelect(product)}
      className="group flex flex-col cursor-pointer"
    >
      {/* Consistent 4:5 Image Frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-parchment rounded-sm border border-border group-hover:border-warm-stone-dark transition-colors duration-200">
        <img
          src={heroImage}
          alt={`${product.title}${activeVariant ? ` in ${activeVariant.colorName}` : ""}`}
          loading="lazy"
          className={`w-full h-full object-cover object-center transition-all duration-500 ease-out motion-reduce:transition-none ${
            secondaryImage
              ? "group-hover:opacity-0"
              : "group-hover:scale-[1.03]"
          }`}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (target.src !== "/product-sofa-1.jpg") {
              target.src = "/product-sofa-1.jpg";
            }
          }}
        />
        {secondaryImage && (
          <img
            src={secondaryImage}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-500 ease-out motion-reduce:transition-none"
          />
        )}

        {/* Single Restrained Top-Left Badge */}
        {badge && (
          <div className="absolute top-3 left-3 z-10">
            {badge.variant === "terracotta" ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[10px] uppercase tracking-wider font-semibold bg-white/95 text-terracotta-dark shadow-sm border border-stone-200/90 backdrop-blur-sm select-none">
                <Tag className="w-3 h-3 text-terracotta-dark stroke-[2.2]" />
                <span>{discountPercent > 0 ? `${discountPercent}% Offer` : badge.label}</span>
              </span>
            ) : (
              <Badge
                variant={badge.variant}
                className="px-2.5 py-1 text-[10px] tracking-[0.12em] font-medium"
              >
                {badge.label}
              </Badge>
            )}
          </div>
        )}

        {/* Top-Right Wishlist & Quick View */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
          <button
            type="button"
            onClick={handleWishlistClick}
            aria-pressed={isWishlisted}
            aria-label={isWishlisted ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
            className="w-8 h-8 rounded-full bg-white/95 text-charcoal hover:text-terracotta border border-border/80 flex items-center justify-center transition-colors duration-200"
          >
            <Heart
              className={`h-4 w-4 stroke-[1.5] transition-colors ${
                isWishlisted ? "fill-terracotta text-terracotta" : "stroke-current"
              }`}
            />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            aria-label={`Quick view ${product.title}`}
            className="w-8 h-8 rounded-full bg-white/95 text-charcoal hover:text-terracotta border border-border/80 items-center justify-center transition-opacity duration-200 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hidden sm:flex"
          >
            <Eye className="h-4 w-4 stroke-[1.5]" />
          </button>
        </div>

        {/* Restrained Quick Add Action */}
        <div className="absolute bottom-0 inset-x-0 p-3 translate-y-full group-hover:translate-y-0 focus-within:translate-y-0 transition-transform duration-200 hidden sm:block">
          <button
            type="button"
            onClick={handleQuickAdd}
            className="w-full h-10 bg-white/95 hover:bg-white text-charcoal text-[11px] uppercase tracking-wider font-semibold rounded-sm border border-border flex items-center justify-center gap-2 transition-colors"
          >
            <ShoppingBag className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Quick Add • {formatCurrency(currentPrice)}</span>
          </button>
        </div>
      </div>

      {/* Card Metadata */}
      <div className="pt-3 space-y-1.5">
        {/* Swatches & Genuine Rating Row */}
        <div className="min-h-[20px] flex items-center justify-between gap-2 text-[11px] text-stone-muted">
          {product.variants.length > 1 ? (
            <div className="flex items-center gap-1.5 min-w-0">
              {product.variants.map((v, idx) => (
                <button
                  type="button"
                  key={v.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveVariantIndex(idx);
                  }}
                  title={v.colorName}
                  aria-label={`Select ${v.colorName} finish`}
                  style={{ backgroundColor: v.hexColor }}
                  className={`w-3 h-3 rounded-full border transition-transform ${
                    activeVariantIndex === idx
                      ? "ring-1 ring-charcoal ring-offset-1 border-transparent scale-110"
                      : "border-black/20 hover:scale-105"
                  }`}
                />
              ))}
              <span className="text-[11px] text-stone-muted ml-0.5 truncate">
                {product.variants.length} finishes
              </span>
            </div>
          ) : (
            <span className="text-[10px] text-stone-muted uppercase tracking-wider truncate">
              {activeVariant?.colorName || "Standard Finish"}
            </span>
          )}

          {hasReviews && (
            <span className="flex items-center gap-1 text-[11px] font-medium text-charcoal/85 shrink-0">
              ★ {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          )}
        </div>

        {/* One-Line Header with Price: Title on Left (strictly 1 line), Current Price on Right */}
        <div className="flex items-baseline justify-between gap-2.5 pt-0.5">
          <h3
            className="font-sans text-[13.5px] sm:text-[15px] text-charcoal font-medium group-hover:text-terracotta transition-colors truncate flex-1 min-w-0 leading-tight"
            title={product.title}
          >
            {product.title}
          </h3>

          <span className="text-xs sm:text-sm font-semibold text-charcoal shrink-0 leading-tight">
            {formatCurrency(currentPrice)}
          </span>
        </div>

        {/* Material on Left, Strikethrough & Offer/Save on Right */}
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <p className="text-[11px] sm:text-xs text-stone-muted truncate flex-1 min-w-0 font-body">
            {product.materials.primaryMaterial}
          </p>

          {hasDiscount && product.originalPrice ? (
            <div className="flex items-baseline gap-1.5 shrink-0">
              {discountPercent > 0 && (
                <span className="text-[10px] font-medium text-terracotta-dark">
                  Save {discountPercent}%
                </span>
              )}
              <span className="text-[11px] text-stone-muted line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
