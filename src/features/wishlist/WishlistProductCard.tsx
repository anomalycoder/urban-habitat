import { useState } from "react";
import { Heart, ShoppingBag } from "lucide-react";
import { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { SafeImage } from "@/components/ui/SafeImage";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface WishlistProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onRemove: (product: Product) => void;
  onAddToCart: (product: Product, variantIndex: number) => void;
}

export function WishlistProductCard({
  product,
  onSelect,
  onRemove,
  onAddToCart,
}: WishlistProductCardProps) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const activeVariant = product.variants[selectedVariantIdx] || product.variants[0];

  const available = activeVariant
    ? Math.max(0, activeVariant.stockQuantity - activeVariant.reservedQuantity)
    : 0;

  const currentPrice = product.basePrice + (activeVariant?.priceAdjustment || 0);
  const isOutOfStock = available <= 0;

  const availabilityLabel = isOutOfStock
    ? "Out of Stock"
    : available <= 3
    ? `Only ${available} left`
    : product.leadTimeWeeks <= 1
    ? "In Stock • Ready to Ship"
    : `Available • ${product.leadTimeWeeks} wk lead`;

  return (
    <article className="bg-white border border-border rounded-sm flex flex-col justify-between group hover:border-warm-stone-dark transition-colors">
      <div>
        {/* Image Header */}
        <div
          onClick={() => onSelect(product)}
          className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden bg-parchment border-b border-border/60"
        >
          <SafeImage
            src={activeVariant?.images?.hero || "/product-sofa-1.jpg"}
            fallbackSrc="/product-sofa-1.jpg"
            alt={`${product.title}${activeVariant ? ` in ${activeVariant.colorName}` : ""}`}
            containerClassName="w-full h-full"
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
          />

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(product);
            }}
            aria-label={`Remove ${product.title} from wishlist`}
            title="Remove from saved pieces"
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 border border-border flex items-center justify-center text-terracotta hover:bg-white hover:text-charcoal transition-colors z-10"
          >
            <Heart className="h-4 w-4 fill-terracotta text-terracotta stroke-[1.5]" />
          </button>

          <div className="absolute bottom-3 left-3 z-10">
            <Badge
              variant={isOutOfStock ? "neutral" : "dark"}
              className="bg-white/95 text-charcoal border border-border/80 text-[10px]"
            >
              {availabilityLabel}
            </Badge>
          </div>
        </div>

        {/* Details */}
        <div className="p-4 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => onSelect(product)}
                className="text-left w-full"
              >
                <h3
                  className="font-sans text-sm sm:text-[15px] text-charcoal font-medium truncate hover:text-terracotta transition-colors"
                  title={product.title}
                >
                  {product.title}
                </h3>
              </button>
              <p className="text-xs text-stone-muted truncate font-body mt-0.5">
                {product.sellerName}
              </p>
            </div>
            <span className="text-sm font-semibold text-charcoal shrink-0">
              {formatCurrency(currentPrice)}
            </span>
          </div>

          {/* Finish selector if variants exist */}
          {product.variants.length > 0 && (
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5">
                {product.variants.map((v, idx) => (
                  <button
                    type="button"
                    key={v.id}
                    onClick={() => setSelectedVariantIdx(idx)}
                    aria-label={`Select ${v.colorName}`}
                    title={v.colorName}
                    style={{ backgroundColor: v.hexColor }}
                    className={`w-3.5 h-3.5 rounded-full border transition-transform ${
                      selectedVariantIdx === idx
                        ? "ring-1 ring-charcoal ring-offset-1 border-transparent scale-110"
                        : "border-black/20 hover:scale-105"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-stone-muted truncate max-w-[140px]">
                {activeVariant?.colorName}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 pt-2 border-t border-border/60 flex items-center gap-2">
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={isOutOfStock}
          onClick={() => onAddToCart(product, selectedVariantIdx)}
          className="flex-1 gap-1.5"
        >
          <ShoppingBag className="h-3.5 w-3.5 stroke-[1.5]" />
          <span>{isOutOfStock ? "Unavailable" : "Add to Bag"}</span>
        </Button>
      </div>
    </article>
  );
}
