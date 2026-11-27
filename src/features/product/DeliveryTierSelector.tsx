import { DeliveryTier } from "@/types";
import { DELIVERY_OPTIONS } from "@/services/api";
import { formatCurrency } from "@/lib/utils";

interface DeliveryTierSelectorProps {
  selectedTier: DeliveryTier;
  onSelectTier: (tier: DeliveryTier) => void;
  orderSubtotal?: number;
}

const DISPLAY_TITLES: Record<DeliveryTier, string> = {
  curbside: "Standard Freight",
  room_of_choice: "Room of Choice",
  white_glove: "White-Glove Delivery",
};

export function DeliveryTierSelector({
  selectedTier,
  onSelectTier,
  orderSubtotal = 0,
}: DeliveryTierSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-charcoal">
          Delivery Service
        </span>
        <span className="text-[11px] text-stone-muted">
          Freight transit after dispatch
        </span>
      </div>

      <div role="radiogroup" aria-label="Select delivery service" className="space-y-2">
        {DELIVERY_OPTIONS.map((opt) => {
          const isSelected = opt.id === selectedTier;
          const isFree = Boolean(opt.freeThreshold && orderSubtotal >= opt.freeThreshold);

          return (
            <button
              type="button"
              role="radio"
              aria-checked={isSelected}
              key={opt.id}
              onClick={() => onSelectTier(opt.id)}
              className={`w-full text-left p-3.5 border rounded-sm cursor-pointer transition-colors ${
                isSelected
                  ? "border-charcoal bg-parchment/70"
                  : "border-border hover:border-warm-stone-dark bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  {/* Accessible Radio Indicator */}
                  <span
                    aria-hidden="true"
                    className={`w-4 h-4 rounded-full border mt-0.5 flex items-center justify-center shrink-0 ${
                      isSelected ? "border-charcoal" : "border-warm-stone-dark"
                    }`}
                  >
                    {isSelected && <span className="w-2 h-2 rounded-full bg-charcoal" />}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-xs font-semibold text-charcoal">
                        {DISPLAY_TITLES[opt.id] || opt.title}
                      </span>
                      <span className="text-[11px] text-stone-muted">
                        · {opt.estimatedBusinessDays}
                      </span>
                    </div>
                    <p className="text-[11px] font-body text-stone-muted mt-0.5 leading-relaxed">
                      {opt.description}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs font-semibold text-charcoal">
                    {isFree ? "Free" : formatCurrency(opt.price)}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
