import React, { useState } from "react";
import { Heart, Eye, ShoppingBag } from "lucide-react";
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
}

export function ProductCard({ product, onSelect, onQuickView }: ProductCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const { addItem } = useCartStore();
  const { addToast } = useToastStore();

  const [activeVariantIndex, setActiveVariantIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const activeVariant = product.variants[activeVariantIndex] || product.variants[0];
  const isWishlisted = isInWishlist(product.id);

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
      unitPrice: product.basePrice + activeVariant.priceAdjustment,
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

  return (
    <article
      onClick={() => onSelect(product)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group flex flex-col cursor-pointer transition-all duration-300"
    >
      {/* Image Container with Aspect Ratio */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-parchment rounded-sm border border-border/60">
        {/* Main Image with Crossfade on Hover to Lifestyle Scene */}
        <img
          src={
            isHovered && activeVariant?.images.roomContext
              ? activeVariant.images.roomContext
              : activeVariant?.images.hero
          }
          alt={product.title}
          loading="lazy"
          className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-105"
        />

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.badges?.map((badge) => (
            <Badge key={badge} variant={badge.includes("Stock") ? "terracotta" : "dark"}>
              {badge}
            </Badge>
          ))}
          {product.originalPrice && (
            <Badge variant="terracotta">
              Save {Math.round(((product.originalPrice - product.basePrice) / product.originalPrice) * 100)}%
            </Badge>
          )}
        </div>

        {/* Floating Quick Action Buttons */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
          <button
            onClick={handleWishlistClick}
            aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
            className="p-2 rounded-full bg-white/90 backdrop-blur-md text-charcoal hover:text-terracotta hover:bg-white shadow-subtle transition-all duration-200"
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                isWishlisted ? "fill-terracotta text-terracotta" : "stroke-current"
              }`}
            />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            aria-label="Quick preview"
            className="p-2 rounded-full bg-white/90 backdrop-blur-md text-charcoal hover:text-terracotta hover:bg-white shadow-subtle transition-all duration-200 opacity-0 group-hover:opacity-100 hidden sm:block"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>

        {/* Slide-Up Quick Add to Cart Button */}
        <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-charcoal/40 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300 hidden sm:block">
          <button
            onClick={handleQuickAdd}
            className="w-full h-10 bg-white/95 hover:bg-white text-charcoal text-xs uppercase tracking-wider font-semibold rounded-sm shadow-subtle flex items-center justify-center gap-2 transition-colors"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Quick Add • {formatCurrency(product.basePrice + (activeVariant?.priceAdjustment || 0))}
          </button>
        </div>
      </div>

      {/* Card Metadata */}
      <div className="pt-3.5 space-y-1.5">
        {/* Color Swatch Dots */}
        {product.variants.length > 1 && (
          <div className="flex items-center gap-1.5 pb-0.5">
            {product.variants.map((v, idx) => (
              <button
                key={v.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveVariantIndex(idx);
                }}
                title={v.colorName}
                style={{ backgroundColor: v.hexColor }}
                className={`w-3 h-3 rounded-full border transition-all ${
                  activeVariantIndex === idx
                    ? "ring-1 ring-charcoal ring-offset-1 border-transparent scale-110"
                    : "border-black/20 hover:scale-105"
                }`}
              />
            ))}
            <span className="text-[10px] text-stone-muted ml-1">
              {product.variants.length} finishes
            </span>
          </div>
        )}

        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-serif text-base text-charcoal font-medium group-hover:text-terracotta transition-colors line-clamp-1">
              {product.title}
            </h3>
            <p className="text-xs text-stone-muted line-clamp-1">
              {product.materials.primaryMaterial}
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="text-sm font-semibold text-charcoal">
              {formatCurrency(product.basePrice + (activeVariant?.priceAdjustment || 0))}
            </span>
            {product.originalPrice && (
              <span className="block text-xs text-stone-muted line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Artisan Workshop & Rating disclosure */}
        <div className="flex items-center justify-between text-[11px] text-stone-muted pt-1 border-t border-border/50">
          <span>By {product.sellerName}</span>
          <span className="flex items-center gap-1">
            ★ {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
        </div>
      </div>
    </article>
  );
}
