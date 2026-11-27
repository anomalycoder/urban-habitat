import { formatCurrency } from "@/lib/utils";

interface PriceSummaryProps {
  subtotal: number;
  discountAmount: number;
  shippingFee?: number | null;
  taxAmount?: number | null;
  totalAmount: number;
  shippingLabel?: string;
  taxLabel?: string;
  totalLabel?: string;
}

export function PriceSummary({
  subtotal,
  discountAmount,
  shippingFee,
  taxAmount,
  totalAmount,
  shippingLabel,
  taxLabel,
  totalLabel = "Estimated Total",
}: PriceSummaryProps) {
  return (
    <div className="space-y-2 text-xs text-stone-muted font-body">
      <div className="flex justify-between">
        <span>Subtotal</span>
        <span className="text-charcoal font-medium">{formatCurrency(subtotal)}</span>
      </div>

      {discountAmount > 0 && (
        <div className="flex justify-between text-terracotta-dark font-medium">
          <span>Discount</span>
          <span>-{formatCurrency(discountAmount)}</span>
        </div>
      )}

      <div className="flex justify-between gap-4">
        <span>Shipping</span>
        <span className="text-charcoal font-medium text-right">
          {shippingLabel
            ? shippingLabel
            : shippingFee === 0
            ? "Complimentary"
            : shippingFee !== undefined && shippingFee !== null
            ? formatCurrency(shippingFee)
            : "Calculated at checkout"}
        </span>
      </div>

      <div className="flex justify-between gap-4">
        <span>Estimated Tax</span>
        <span className="text-charcoal font-medium text-right">
          {taxLabel
            ? taxLabel
            : taxAmount !== undefined && taxAmount !== null
            ? formatCurrency(taxAmount)
            : "Calculated at checkout"}
        </span>
      </div>

      <div className="flex justify-between text-sm sm:text-base text-charcoal font-semibold pt-3 border-t border-border font-sans">
        <span>{totalLabel}</span>
        <span>{formatCurrency(totalAmount)}</span>
      </div>
    </div>
  );
}
