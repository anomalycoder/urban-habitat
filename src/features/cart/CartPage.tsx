import { ArrowLeft } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { CartItem } from "./CartItem";
import { CartSummary } from "./CartSummary";
import { EmptyCart } from "./EmptyCart";

interface CartPageProps {
  onExploreCatalog: () => void;
  onDiscoverNewArrivals: () => void;
  onProceedToCheckout: () => void;
  onNavigateProductSlug: (slug: string) => void;
}

export function CartPage({
  onExploreCatalog,
  onDiscoverNewArrivals,
  onProceedToCheckout,
  onNavigateProductSlug,
}: CartPageProps) {
  const {
    items,
    removeItem,
    updateQuantity,
    subtotal,
    shippingFee,
    discountAmount,
    taxAmount,
    totalAmount,
    totalCount,
    promoCode,
    applyPromoCode,
    error,
  } = useCartStore();

  const count = totalCount();
  const hasStockIssues = items.some((i) => i.inStock === false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <button
            type="button"
            onClick={onExploreCatalog}
            className="inline-flex items-center gap-1.5 text-xs text-stone-muted hover:text-charcoal transition-colors mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Continue Browsing</span>
          </button>
          <h1 className="font-serif text-2xl sm:text-3xl text-charcoal font-normal">
            Shopping Bag
          </h1>
          <p className="text-xs sm:text-sm font-body text-stone-muted mt-1">
            {count} {count === 1 ? "piece" : "pieces"} selected for freight delivery
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyCart
          onExplore={onExploreCatalog}
          onDiscoverNewArrivals={onDiscoverNewArrivals}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Main Column: Selected Items */}
          <div className="lg:col-span-8 space-y-4">
            {error && (
              <div
                role="alert"
                className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-sm"
              >
                {error}
              </div>
            )}

            <div className="bg-white border border-border rounded-sm px-4 sm:px-6 divide-y divide-border">
              {items.map((item) => (
                <CartItem
                  key={item.variantId}
                  item={item}
                  variant="page"
                  onNavigateProduct={onNavigateProductSlug}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                />
              ))}
            </div>
          </div>

          {/* Right Summary Column */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-parchment border border-border rounded-sm p-6 space-y-5">
            <h2 className="font-serif text-xl text-charcoal font-normal border-b border-border pb-3">
              Order Summary
            </h2>

            <CartSummary
              subtotal={subtotal()}
              discountAmount={discountAmount()}
              shippingFee={shippingFee()}
              taxAmount={taxAmount()}
              totalAmount={totalAmount()}
              promoCode={promoCode}
              onApplyPromo={applyPromoCode}
              mode="page"
              hasStockIssues={hasStockIssues}
              onCheckout={onProceedToCheckout}
            />
          </aside>
        </div>
      )}
    </div>
  );
}
