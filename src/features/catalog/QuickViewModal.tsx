import { useState, useEffect, useMemo } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/stores/cartStore";
import { useToastStore } from "@/stores/toastStore";
import { ShoppingBag, ArrowRight, ShieldCheck, Truck } from "lucide-react";

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onViewFullDetails: (product: Product) => void;
}

export function QuickViewModal({
  product,
  isOpen,
  onClose,
  onViewFullDetails,
}: QuickViewModalProps) {
  const { addItem } = useCartStore();
  const { addToast } = useToastStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setActiveImageIdx(0);
  }, [product?.id, isOpen]);

  const variant = product?.variants[selectedVariantIdx] || product?.variants[0];

  const galleryImages = useMemo(() => {
    if (!variant?.images) return ["/product-sofa-1.jpg"];
    const candidates = [
      variant.images.hero,
      variant.images.alternateAngle,
      variant.images.roomContext,
      variant.images.textureCloseUp,
    ].filter((u): u is string => Boolean(u && u.trim()));
    const unique = Array.from(new Set(candidates));
    return unique.length > 0 ? unique.slice(0, 4) : ["/product-sofa-1.jpg"];
  }, [variant]);

  if (!product) return null;

  const price = product.basePrice + (variant?.priceAdjustment || 0);
  const hasDiscount = Boolean(product.originalPrice && product.originalPrice > price);
  const availableStock = variant
    ? Math.max(0, variant.stockQuantity - variant.reservedQuantity)
    : 0;
  const isOutOfStock = availableStock <= 0;
  const mainImage = galleryImages[activeImageIdx] || galleryImages[0];

  const handleAddToCart = () => {
    if (!variant || isOutOfStock) return;
    addItem({
      productId: product.id,
      variantId: variant.id,
      title: product.title,
      slug: product.slug,
      colorName: variant.colorName,
      hexColor: variant.hexColor,
      fabricName: variant.fabricName,
      unitPrice: price,
      quantity: 1,
      availableStock,
      inStock: !isOutOfStock,
      thumbnail: variant.images.hero,
      dimensions: product.dimensions,
      requiresFreight: product.requiresFreight,
      sellerName: product.sellerName,
    });

    addToast({
      type: "success",
      title: "Added to Bag",
      description: `${product.title} (${variant.colorName})`,
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="xl">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left: Compact Product Gallery (5 cols) */}
        <div className="md:col-span-6 space-y-2.5">
          <div className="aspect-[4/4] max-h-[380px] w-full bg-parchment rounded-sm overflow-hidden border border-border">
            <img
              src={mainImage}
              alt={product.title}
              className="w-full h-full object-cover object-center"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                if (target.src !== "/product-sofa-1.jpg") {
                  target.src = "/product-sofa-1.jpg";
                }
              }}
            />
          </div>
          {galleryImages.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {galleryImages.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  aria-label={`View image ${i + 1}`}
                  className={`aspect-[4/3] rounded-sm overflow-hidden border bg-parchment transition-colors ${
                    activeImageIdx === i
                      ? "border-charcoal ring-1 ring-charcoal"
                      : "border-border opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    className="w-full h-full object-cover object-center"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      if (target.src !== "/product-sofa-1.jpg") {
                        target.src = "/product-sofa-1.jpg";
                      }
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details, Swatches & Actions (6 cols) */}
        <div className="md:col-span-6 flex flex-col justify-between space-y-4 pr-2">
          <div className="space-y-3">
            <div className="pr-8">
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                <Badge variant="stone" className="text-[10px]">
                  {product.roomCategory}
                </Badge>
                {product.badges?.slice(0, 1).map((b) => (
                  <Badge key={b} variant="dark" className="text-[10px]">
                    {b}
                  </Badge>
                ))}
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-normal text-charcoal leading-snug">
                {product.title}
              </h2>
              <p className="text-xs text-stone-muted mt-0.5">
                {product.materials.primaryMaterial}
              </p>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-xl font-semibold text-charcoal">
                {formatCurrency(price)}
              </span>
              {hasDiscount && product.originalPrice && (
                <span className="text-sm text-stone-muted line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-xs font-body text-stone-muted leading-relaxed line-clamp-3">
              {product.description}
            </p>

            {/* Finish Swatch Selector */}
            <div className="space-y-2 pt-2.5 border-t border-border">
              <div className="flex justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-charcoal">
                  Finish: {variant?.colorName}
                </span>
                <span className="text-stone-muted">{variant?.fabricName}</span>
              </div>
              <div className="flex items-center gap-2">
                {product.variants.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantIdx(i);
                      setActiveImageIdx(0);
                    }}
                    style={{ backgroundColor: v.hexColor }}
                    className={`w-6 h-6 rounded-full border transition-all ${
                      selectedVariantIdx === i
                        ? "ring-2 ring-charcoal ring-offset-2 scale-105"
                        : "border-black/20 hover:scale-105"
                    }`}
                    title={v.colorName}
                    aria-label={`Select ${v.colorName} finish`}
                  />
                ))}
              </div>
            </div>

            {/* Spatial Dimension Quick Summary */}
            <div className="bg-parchment px-3.5 py-2.5 rounded-sm border border-border text-xs space-y-0.5">
              <span className="font-semibold uppercase tracking-wider text-charcoal block text-[11px]">
                Spatial Dimensions
              </span>
              <p className="text-stone-muted">
                {product.dimensions.width}&quot; W × {product.dimensions.depth}&quot; D ×{" "}
                {product.dimensions.height}&quot; H • {product.dimensions.weightLbs} lbs
              </p>
              <p className="text-[11px] text-stone-muted">
                Min. Doorway Clearance:{" "}
                <strong className="text-charcoal">{product.dimensions.minDoorwayWidth}&quot;</strong>
              </p>
            </div>

            {/* Logistics reassurance */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-stone-muted">
              <div className="flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-charcoal" />
                <span>White-Glove Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-charcoal" />
                <span>30-Day In-Home Trial</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="space-y-2 pt-3 border-t border-border">
            <Button
              variant="primary"
              size="lg"
              disabled={isOutOfStock}
              className="w-full flex items-center justify-center gap-2"
              onClick={handleAddToCart}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>
                {isOutOfStock ? "Out of Stock" : `Add to Bag • ${formatCurrency(price)}`}
              </span>
            </Button>
            <Button
              variant="outline"
              size="md"
              className="w-full flex items-center justify-center gap-1.5"
              onClick={() => {
                onClose();
                onViewFullDetails(product);
              }}
            >
              <span>View Complete Specifications &amp; Joinery</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
