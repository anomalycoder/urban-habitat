import { Drawer } from "@/components/ui/Drawer";
import { useCartStore } from "@/stores/cartStore";
import { formatCurrency } from "@/lib/utils";
import { CartItem } from "./CartItem";
import { CartSummary } from "./CartSummary";
import { EmptyCart } from "./EmptyCart";

interface CartDrawerProps {
  onProceedToCheckout: () => void;
  onViewBagPage: () => void;
  onExploreCatalog: () => void;
  onDiscoverNewArrivals: () => void;
  onNavigateProductSlug: (slug: string) => void;
}

export function CartDrawer({
  onProceedToCheckout,
  onViewBagPage,
  onExploreCatalog,
  onDiscoverNewArrivals,
  onNavigateProductSlug,
}: CartDrawerProps) {
  const {
    isOpen,
    closeCart,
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

  const sub = subtotal();
  const count = totalCount();
  const freeShippingThreshold = 2500;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - sub);
  const hasStockIssues = items.some((i) => i.inStock === false);

  return (
    <Drawer
      isOpen={isOpen}
      onClose={closeCart}
      title="Shopping Bag"
      subtitle={`${count} ${count === 1 ? "item" : "items"}`}
      footer={
        items.length > 0 ? (
          <CartSummary
            subtotal={sub}
            discountAmount={discountAmount()}
            shippingFee={shippingFee()}
            taxAmount={taxAmount()}
            totalAmount={totalAmount()}
            promoCode={promoCode}
            onApplyPromo={applyPromoCode}
            mode="drawer"
            hasStockIssues={hasStockIssues}
            onViewFullBag={() => {
              closeCart();
              onViewBagPage();
            }}
            onCheckout={() => {
              closeCart();
              onProceedToCheckout();
            }}
          />
        ) : null
      }
    >
      {items.length === 0 ? (
        <EmptyCart
          compact
          onExplore={() => {
            closeCart();
            onExploreCatalog();
          }}
          onDiscoverNewArrivals={() => {
            closeCart();
            onDiscoverNewArrivals();
          }}
        />
      ) : (
        <div className="space-y-4">
          {error && (
            <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-sm">
              {error}
            </p>
          )}

          {/* Restrained Freight Threshold Notice */}
          <div className="bg-parchment px-3.5 py-2.5 rounded-sm border border-border text-[11px] text-charcoal">
            {remainingForFreeShipping > 0
              ? `Add ${formatCurrency(remainingForFreeShipping)} more for complimentary Room of Choice freight.`
              : "Complimentary Room of Choice freight unlocked."}
          </div>

          <div className="divide-y divide-border">
            {items.map((item) => (
              <CartItem
                key={item.variantId}
                item={item}
                variant="drawer"
                onNavigateProduct={(slug) => {
                  closeCart();
                  onNavigateProductSlug(slug);
                }}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </div>
        </div>
      )}
    </Drawer>
  );
}
