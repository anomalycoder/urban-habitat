import React, { useState } from "react";
import { Tag, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PriceSummary } from "./PriceSummary";

interface CartSummaryProps {
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  promoCode: string;
  onApplyPromo: (code: string) => { success: boolean; message: string };
  onCheckout: () => void;
  onViewFullBag?: () => void;
  mode?: "drawer" | "page";
  hasStockIssues?: boolean;
}

export function CartSummary({
  subtotal,
  discountAmount,
  shippingFee,
  taxAmount,
  totalAmount,
  promoCode,
  onApplyPromo,
  onCheckout,
  onViewFullBag,
  mode = "drawer",
  hasStockIssues = false,
}: CartSummaryProps) {
  const [inputCode, setInputCode] = useState("");
  const [promoMessage, setPromoMessage] = useState<{
    success: boolean;
    text: string;
  } | null>(null);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    const res = onApplyPromo(inputCode);
    setPromoMessage({ success: res.success, text: res.message });
    if (res.success) setInputCode("");
  };

  return (
    <div className="space-y-4">
      {/* Promo Code Input */}
      <form onSubmit={handleApplyPromo} className="flex gap-2">
        <div className="relative flex-1">
          <label htmlFor={`promo-input-${mode}`} className="sr-only">
            Promo code
          </label>
          <Tag className="absolute left-3 top-2.5 h-3.5 w-3.5 text-stone-muted" />
          <input
            id={`promo-input-${mode}`}
            type="text"
            placeholder="Promo code"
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
          role="status"
          className={`text-[11px] ${
            promoMessage.success ? "text-emerald-800 font-medium" : "text-rose-700"
          }`}
        >
          {promoMessage.text}
        </p>
      )}

      {promoCode && (
        <div className="flex justify-between text-xs text-emerald-900 bg-emerald-50/70 px-3 py-2 rounded-sm border border-emerald-200">
          <span>Applied Code: {promoCode}</span>
          <span className="font-medium">Active</span>
        </div>
      )}

      <div className="pt-2 border-t border-border">
        <PriceSummary
          subtotal={subtotal}
          discountAmount={discountAmount}
          shippingFee={shippingFee}
          taxAmount={mode === "page" ? taxAmount : undefined}
          taxLabel={mode === "drawer" ? "Calculated at checkout" : undefined}
          totalAmount={mode === "page" ? totalAmount : Math.max(0, subtotal - discountAmount + shippingFee)}
          totalLabel={mode === "drawer" ? "Estimated Subtotal & Freight" : "Estimated Total"}
        />
      </div>

      {mode === "page" && (
        <p className="text-[11px] font-body text-stone-muted leading-relaxed">
          Final freight tier selection and destination sales tax are confirmed on the Checkout screen. All totals are authoritatively verified server-side.
        </p>
      )}

      <div className="space-y-2.5 pt-1">
        <Button
          type="button"
          variant="primary"
          size="lg"
          disabled={hasStockIssues}
          onClick={onCheckout}
          className="w-full flex items-center justify-center gap-2"
        >
          <span>{hasStockIssues ? "Adjust Out-of-Stock Items" : "Proceed to Checkout"}</span>
          <ArrowRight className="h-4 w-4 stroke-[1.5]" />
        </Button>

        {mode === "drawer" && onViewFullBag && (
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onViewFullBag}
            className="w-full"
          >
            View Bag
          </Button>
        )}
      </div>
    </div>
  );
}
