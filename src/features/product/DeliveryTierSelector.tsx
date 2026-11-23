import { DeliveryTier } from "@/types";
import { DELIVERY_OPTIONS } from "@/services/api";
import { formatCurrency } from "@/lib/utils";
import { Check } from "lucide-react";

interface DeliveryTierSelectorProps {
  selectedTier: DeliveryTier;
  onSelectTier: (tier: DeliveryTier) => void;
  orderSubtotal?: number;
}

export function DeliveryTierSelector({
  selectedTier,
  onSelectTier,
  orderSubtotal = 0,
}: DeliveryTierSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-charcoal">
          Freight Delivery Method
        </span>
        <span className="text-[11px] text-terracotta font-medium">
          Complimentary White-Glove over $3,500
        </span>
      </div>

      <div className="space-y-2.5">
        {DELIVERY_OPTIONS.map((opt) => {
          const isSelected = opt.id === selectedTier;
          const isFree = opt.freeThreshold && orderSubtotal >= opt.freeThreshold;

          return (
            <div
              key={opt.id}
              onClick={() => onSelectTier(opt.id)}
              className={`p-3.5 border rounded-sm cursor-pointer transition-all ${
                isSelected
                  ? "border-charcoal bg-parchment/60 ring-1 ring-charcoal"
                  : "border-border hover:border-charcoal/30 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div
                    className={`w-4 h-4 rounded-full border mt-0.5 flex items-center justify-center shrink-0 ${
                      isSelected
                        ? "border-charcoal bg-charcoal text-white"
                        : "border-border"
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-charcoal">
                      {opt.title}
                    </h5>
                    <p className="text-[11px] text-stone-muted mt-0.5 leading-relaxed">
                      {opt.description}
                    </p>
                    <span className="text-[10px] text-stone-muted block mt-1">
                      Estimated transit: {opt.estimatedBusinessDays}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs font-semibold text-charcoal">
                    {isFree ? (
                      <span className="text-emerald-700 uppercase font-bold text-[11px]">
                        Free
                      </span>
                    ) : (
                      formatCurrency(opt.price)
                    )}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
