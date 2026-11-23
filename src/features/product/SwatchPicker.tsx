import { ProductVariant } from "@/types";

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
    <div className="space-y-3.5">
      <div className="flex items-center justify-between text-xs">
        <div>
          <span className="text-stone-muted uppercase tracking-wider text-[11px] block">
            Upholstery & Finish
          </span>
          <span className="font-semibold text-charcoal text-sm mt-0.5 block">
            {currentVariant?.colorName}
          </span>
        </div>
        {rubCount && (
          <span className="text-[11px] text-stone-muted bg-light-grey px-2 py-0.5 rounded-sm">
            {rubCount.toLocaleString()} Martindale Rubs
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {variants.map((v) => {
          const isSelected = v.id === selectedVariantId;
          return (
            <button
              key={v.id}
              onClick={() => onSelectVariant(v)}
              className={`group relative flex items-center gap-2 p-1.5 rounded-sm border transition-all ${
                isSelected
                  ? "border-charcoal bg-parchment ring-1 ring-charcoal"
                  : "border-border hover:border-charcoal/40 bg-white"
              }`}
            >
              <span
                style={{ backgroundColor: v.hexColor }}
                className="w-6 h-6 rounded-full border border-black/10 shrink-0 shadow-inner"
              />
              <span className="text-xs font-medium text-charcoal pr-1 hidden sm:inline">
                {v.colorName}
              </span>
              {v.priceAdjustment !== 0 && (
                <span className="text-[10px] text-stone-muted">
                  +{v.priceAdjustment > 0 ? `$${v.priceAdjustment}` : ""}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
