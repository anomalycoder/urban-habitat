import { useState } from "react";
import { Product } from "@/types";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useCartStore } from "@/stores/cartStore";
import { useToastStore } from "@/stores/toastStore";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { WishlistProductCard } from "./WishlistProductCard";
import { EmptyWishlist } from "./EmptyWishlist";

interface WishlistPageProps {
  onNavigateProduct: (product: Product) => void;
  onExploreCatalog: () => void;
  embedded?: boolean;
}

export function WishlistPage({
  onNavigateProduct,
  onExploreCatalog,
  embedded = false,
}: WishlistPageProps) {
  const { items, isLoading, error, removeItem, clearWishlist } = useWishlistStore();
  const { addItem: addToCart } = useCartStore();
  const { addToast } = useToastStore();

  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);

  const handleRemove = (product: Product) => {
    removeItem(product.id);
    addToast({
      type: "info",
      title: "Removed from Saved Pieces",
      description: product.title,
    });
  };

  const handleAddToCart = (product: Product, variantIndex: number) => {
    const variant = product.variants[variantIndex] || product.variants[0];
    if (!variant) return;

    const availableStock = Math.max(0, variant.stockQuantity - variant.reservedQuantity);
    if (availableStock <= 0) {
      addToast({
        type: "warning",
        title: "Currently Unavailable",
        description: `${product.title} (${variant.colorName}) is out of stock.`,
      });
      return;
    }

    addToCart({
      productId: product.id,
      variantId: variant.id,
      title: product.title,
      slug: product.slug,
      colorName: variant.colorName,
      hexColor: variant.hexColor,
      fabricName: variant.fabricName,
      unitPrice: product.basePrice + variant.priceAdjustment,
      quantity: 1,
      availableStock,
      inStock: true,
      thumbnail: variant.images.hero,
      dimensions: product.dimensions,
      requiresFreight: product.requiresFreight,
      sellerName: product.sellerName,
    });

    addToast({
      type: "success",
      title: "Added to Shopping Bag",
      description: `${product.title} (${variant.colorName})`,
    });
  };

  const handleConfirmClear = () => {
    clearWishlist();
    setIsClearConfirmOpen(false);
    addToast({
      type: "info",
      title: "Collection Cleared",
      description: "All saved pieces have been removed.",
    });
  };

  const containerClass = embedded
    ? "space-y-6"
    : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8";

  return (
    <section aria-labelledby="wishlist-heading" className={containerClass}>
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
            Curated Collection • {items.length} {items.length === 1 ? "Piece" : "Pieces"}
          </span>
          <h2
            id="wishlist-heading"
            className="font-serif text-2xl sm:text-3xl text-charcoal font-normal"
          >
            Your Saved Pieces
          </h2>
          <p className="text-xs sm:text-sm font-body text-stone-muted">
            A collection of pieces you&apos;ve fallen for.
          </p>
        </div>

        {items.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsClearConfirmOpen(true)}
          >
            Clear Collection
          </Button>
        )}
      </div>

      {/* Loading & Error Feedback */}
      {isLoading && (
        <div className="py-10 text-center text-xs text-stone-muted">
          Synchronizing your saved collection...
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-sm"
        >
          {error}
        </div>
      )}

      {/* Grid or Thoughtful Empty State */}
      {!isLoading && items.length === 0 ? (
        <EmptyWishlist onExplore={onExploreCatalog} compact={embedded} />
      ) : (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            embedded ? "lg:grid-cols-3" : "lg:grid-cols-4"
          } gap-6`}
        >
          {items.map((product) => (
            <WishlistProductCard
              key={product.id}
              product={product}
              onSelect={onNavigateProduct}
              onRemove={handleRemove}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      )}

      {/* Clear Confirmation Dialog */}
      <Modal
        isOpen={isClearConfirmOpen}
        onClose={() => setIsClearConfirmOpen(false)}
        title="Clear Saved Pieces?"
        maxWidth="sm"
      >
        <div className="space-y-5">
          <p className="text-xs sm:text-sm font-body text-stone-muted leading-relaxed">
            This will remove all {items.length} saved furniture pieces from your wishlist collection.
          </p>
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsClearConfirmOpen(false)}
            >
              Keep Collection
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleConfirmClear}
            >
              Clear All
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
