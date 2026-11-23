import { useState } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/stores/cartStore";
import { formatCurrency } from "@/lib/utils";
import { Trash2, Plus, Minus, ArrowRight, ShieldCheck, Tag } from "lucide-react";

interface CartDrawerProps {
  onProceedToCheckout: () => void;
  onNavigateProductSlug: (slug: string) => void;
}

export function CartDrawer({
  onProceedToCheckout,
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
    totalAmount,
    promoCode,
    applyPromoCode,
  } = useCartStore();

  const [inputCode, setInputCode] = useState("");
  const [promoMessage, setPromoMessage] = useState<{ success: boolean; text: string } | null>(null);

  const sub = subtotal();
  const freeShippingThreshold = 2500;
  const progressPercent = Math.min(100, (sub / freeShippingThreshold) * 100);
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - sub);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    const res = useCartStore.getState().applyPromoCode(inputCode);
    setPromoMessage({ success: res.success, text: res.message });
    if (res.success) setInputCode("");
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={closeCart}
      title="Shopping Bag"
      subtitle={`${items.length} unique ${items.length === 1 ? "piece" : "pieces"} selected`}
      footer={
        items.length > 0 ? (
          <div className="space-y-4">
            {/* Promo Code Input */}
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-2.5 h-3.5 w-3.5 text-stone-muted" />
                <input
                  type="text"
                  placeholder="Promo code (e.g. WELCOME10)"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  className="w-full h-9 pl-9 pr-2 text-xs uppercase tracking-wider border border-border rounded-sm bg-white focus:outline-none focus:border-charcoal"
                />
              </div>
              <Button type="submit" variant="secondary" size="sm">
                Apply
              </Button>
            </form>

            {promoMessage && (
              <p
                className={`text-[11px] ${
                  promoMessage.success ? "text-emerald-700 font-medium" : "text-rose-700"
                }`}
              >
                {promoMessage.text}
              </p>
            )}

            {promoCode && (
              <div className="flex justify-between text-xs text-emerald-800 bg-emerald-50/60 p-2 rounded-sm border border-emerald-200">
                <span>Code Active: {promoCode}</span>
                <span>-{formatCurrency(discountAmount())}</span>
              </div>
            )}

            {/* Calculations Breakdown */}
            <div className="space-y-1.5 text-xs text-stone-muted pt-2 border-t border-border">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-charcoal font-medium">{formatCurrency(sub)}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Freight Shipping</span>
                <span className="text-charcoal font-medium">
                  {shippingFee() === 0 ? "Complimentary" : formatCurrency(shippingFee())}
                </span>
              </div>
              {discountAmount() > 0 && (
                <div className="flex justify-between text-terracotta font-medium">
                  <span>Patron Discount</span>
                  <span>-{formatCurrency(discountAmount())}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-charcoal font-semibold pt-2 border-t border-border">
                <span>Estimated Total</span>
                <span>{formatCurrency(totalAmount())}</span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full flex items-center justify-center gap-2"
              onClick={() => {
                closeCart();
                onProceedToCheckout();
              }}
            >
              Proceed to Freight Delivery
              <ArrowRight className="h-4 w-4" />
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-stone-muted uppercase tracking-wider">
              <ShieldCheck className="h-3.5 w-3.5 text-charcoal" />
              <span>PCI-DSS SAQ-A Certified • 30-Day In-Home Trial</span>
            </div>
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        <div className="py-20 text-center space-y-4">
          <p className="font-serif text-xl text-charcoal font-normal">
            Your shopping bag is empty
          </p>
          <p className="text-xs text-stone-muted max-w-xs mx-auto leading-relaxed">
            Explore our curated living, dining, and architectural seating pieces to begin your interior collection.
          </p>
          <Button variant="outline" size="sm" onClick={closeCart}>
            Explore Catalog
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Complimentary Freight Progress Bar */}
          <div className="bg-parchment p-3.5 rounded-sm border border-border/80 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-charcoal font-medium">
                {remainingForFreeShipping > 0
                  ? `Add ${formatCurrency(remainingForFreeShipping)} for Complimentary Freight`
                  : "Complimentary Freight Unlocked!"}
              </span>
              <span className="text-stone-muted">{Math.round(progressPercent)}%</span>
            </div>
            <div className="w-full h-1.5 bg-warm-stone/40 rounded-full overflow-hidden">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full bg-charcoal transition-all duration-300"
              />
            </div>
          </div>

          {/* Cart Item Cards */}
          <div className="divide-y divide-border">
            {items.map((item) => (
              <div key={item.variantId} className="py-4 flex gap-4">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  onClick={() => {
                    closeCart();
                    onNavigateProductSlug(item.slug);
                  }}
                  className="w-20 h-24 object-cover rounded-sm bg-parchment border border-border shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                />

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h4
                      onClick={() => {
                        closeCart();
                        onNavigateProductSlug(item.slug);
                      }}
                      className="text-xs font-semibold text-charcoal hover:text-terracotta cursor-pointer transition-colors"
                    >
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-stone-muted mt-0.5">
                      Finish: <span className="text-charcoal">{item.colorName}</span>
                    </p>
                    <p className="text-[10px] text-stone-muted">
                      {item.dimensions.width}&quot; W × {item.dimensions.depth}&quot; D × {item.dimensions.height}&quot; H
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-border rounded-sm bg-white">
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        className="p-1 hover:bg-light-grey text-stone-muted hover:text-charcoal"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-2 text-xs font-medium text-charcoal">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        className="p-1 hover:bg-light-grey text-stone-muted hover:text-charcoal"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-charcoal">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                      <button
                        onClick={() => removeItem(item.variantId)}
                        className="text-stone-muted hover:text-rose-700 p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Drawer>
  );
}
