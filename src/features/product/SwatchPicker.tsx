import { ProductVariant } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface SwatchPickerProps {
  variants: ProductVariant[];
  selectedVariantId: string;
  onSelectVariant: (variant: ProductVariant) => void;
  rubCount?: number;
}

export function SwatchPicker({
  variants,
  selectedVariantId,
  onSelectVariant,
  rubCount,
}: SwatchPickerProps) {
  const currentVariant = variants.find((v) => v.id === selectedVariantId) || variants[0];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <div>
          <span className="text-stone-muted text-[11px] uppercase tracking-wider block">
            Finish
          </span>
          <span className="font-medium text-charcoal text-sm mt-0.5 block">
            {currentVariant?.colorName}
            {currentVariant?.fabricName ? ` · ${currentVariant.fabricName}` : ""}
          </span>
        </div>
        {rubCount && (
          <span className="text-[11px] text-stone-muted bg-parchment px-2.5 py-1 rounded-sm border border-border shrink-0">
            {rubCount.toLocaleString()} Martindale rubs
          </span>
        )}
      </div>

      <div
        role="radiogroup"
        aria-label="Select finish"
        className="flex flex-wrap items-center gap-2.5"
      >
        {variants.map((v) => {
          const isSelected = v.id === selectedVariantId;
          const available = Math.max(0, v.stockQuantity - v.reservedQuantity);
          const isUnavailable = available <= 0;

          return (
            <button
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-disabled={isUnavailable}
              disabled={isUnavailable}
              key={v.id}
              onClick={() => onSelectVariant(v)}
              title={
                isUnavailable
                  ? `${v.colorName} (Out of stock)`
                  : v.colorName
              }
              className={`relative flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-sm border text-xs transition-colors ${
                isUnavailable
                  ? "border-border bg-parchment/50 text-stone-muted opacity-55 cursor-not-allowed"
                  : isSelected
                  ? "border-charcoal bg-parchment text-charcoal font-medium"
                  : "border-border hover:border-warm-stone-dark bg-white text-charcoal"
              }`}
            >
              <span
                style={{ backgroundColor: v.hexColor }}
                className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                aria-hidden="true"
              />
              <span>{v.colorName}</span>
              {v.priceAdjustment !== 0 && !isUnavailable && (
                <span className="text-[11px] text-stone-muted">
                  {v.priceAdjustment > 0
                    ? `+${formatCurrency(v.priceAdjustment)}`
                    : formatCurrency(v.priceAdjustment)}
                </span>
              )}
              {isUnavailable && (
                <span className="text-[10px] uppercase tracking-wider text-rose-700">
                  Unavailable
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
