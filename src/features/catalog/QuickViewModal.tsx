import { useState } from "react";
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

  if (!product) return null;

  const variant = product.variants[selectedVariantIdx] || product.variants[0];
  const price = product.basePrice + (variant?.priceAdjustment || 0);

  const handleAddToCart = () => {
    if (!variant) return;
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left: Product Images */}
        <div className="space-y-3">
          <div className="aspect-[4/5] bg-parchment rounded-sm overflow-hidden border border-border">
            <img
              src={variant?.images.hero}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[variant?.images.hero, variant?.images.roomContext, variant?.images.textureCloseUp].map(
              (img, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-sm overflow-hidden border border-border bg-parchment"
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </div>
              )
            )}
          </div>
        </div>

        {/* Right: Details & Swatches */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="stone">{product.roomCategory}</Badge>
                {product.badges?.map((b) => (
                  <Badge key={b} variant="dark">
                    {b}
                  </Badge>
                ))}
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-charcoal">
                {product.title}
              </h2>
              <p className="text-xs text-stone-muted mt-1">
                Handcrafted by <span className="text-charcoal font-medium">{product.sellerName}</span>
              </p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-charcoal">
                {formatCurrency(price)}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-stone-muted line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-xs text-stone-muted leading-relaxed line-clamp-3">
              {product.description}
            </p>

            {/* Finish Swatch Selector */}
            <div className="space-y-2 pt-2 border-t border-border">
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
                    onClick={() => setSelectedVariantIdx(i)}
                    style={{ backgroundColor: v.hexColor }}
                    className={`w-7 h-7 rounded-full border transition-all ${
                      selectedVariantIdx === i
                        ? "ring-2 ring-charcoal ring-offset-2 scale-105"
                        : "border-black/20 hover:scale-105"
                    }`}
                    title={v.colorName}
                  />
                ))}
              </div>
            </div>

            {/* Spatial Dimension Quick Summary */}
            <div className="bg-parchment p-3.5 rounded-sm border border-border text-xs space-y-1">
              <span className="font-semibold uppercase tracking-wider text-charcoal block">
                Spatial Dimensions
              </span>
              <p className="text-stone-muted">
                {product.dimensions.width}&quot; W × {product.dimensions.depth}&quot; D × {product.dimensions.height}&quot; H • {product.dimensions.weightLbs} lbs
              </p>
              <p className="text-[11px] text-stone-muted">
                Min. Doorway Clearance: <strong className="text-charcoal">{product.dimensions.minDoorwayWidth}&quot;</strong>
              </p>
            </div>

            {/* Logistics reassurance */}
            <div className="flex items-center gap-4 text-xs text-stone-muted pt-1">
              <div className="flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-charcoal" />
                <span>White-Glove Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-charcoal" />
                <span>30-Day In-Home Trial</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="space-y-2 pt-4 border-t border-border">
            <Button
              variant="primary"
              size="lg"
              className="w-full flex items-center justify-center gap-2"
              onClick={handleAddToCart}
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Bag • {formatCurrency(price)}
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
              View Complete Specifications & Joinery
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
