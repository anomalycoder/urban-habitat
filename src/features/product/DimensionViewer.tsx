import { SpatialDimensions } from "@/types";
import { CheckCircle2, AlertTriangle } from "lucide-react";

interface DimensionViewerProps {
  dimensions: SpatialDimensions;
}

export function DimensionViewer({ dimensions }: DimensionViewerProps) {
  // Standard residential entry door is 32 inches wide
  const isDoorwayFeasible = dimensions.minDoorwayWidth <= 32;

  return (
    <div className="bg-white border border-border p-6 rounded-sm space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h4 className="font-serif text-lg text-charcoal font-medium">
            Spatial Dimensions & Clearances
          </h4>
          <p className="text-xs text-stone-muted">
            Engineered spatial fit for residential and penthouse installations
          </p>
        </div>
        <span className="text-xs uppercase tracking-wider font-semibold text-charcoal px-2.5 py-1 bg-light-grey rounded-sm">
          Unit: Inches (US)
        </span>
      </div>

      {/* Grid of Measurements */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div className="bg-parchment p-3 rounded-sm border border-border/60">
          <span className="text-stone-muted uppercase tracking-wider text-[10px] block">
            Overall Width
          </span>
          <span className="font-semibold text-base text-charcoal mt-0.5 block">
            {dimensions.width}&quot;
          </span>
        </div>

        <div className="bg-parchment p-3 rounded-sm border border-border/60">
          <span className="text-stone-muted uppercase tracking-wider text-[10px] block">
            Overall Depth
          </span>
          <span className="font-semibold text-base text-charcoal mt-0.5 block">
            {dimensions.depth}&quot;
          </span>
        </div>

        <div className="bg-parchment p-3 rounded-sm border border-border/60">
          <span className="text-stone-muted uppercase tracking-wider text-[10px] block">
            Overall Height
          </span>
          <span className="font-semibold text-base text-charcoal mt-0.5 block">
            {dimensions.height}&quot;
          </span>
        </div>

        <div className="bg-parchment p-3 rounded-sm border border-border/60">
          <span className="text-stone-muted uppercase tracking-wider text-[10px] block">
            Total Weight
          </span>
          <span className="font-semibold text-base text-charcoal mt-0.5 block">
            {dimensions.weightLbs} lbs
          </span>
        </div>
      </div>

      {/* Seating Specifics if present */}
      {(dimensions.seatHeight || dimensions.seatDepth || dimensions.armHeight) && (
        <div className="grid grid-cols-3 gap-4 text-xs border-t border-border pt-4">
          {dimensions.seatHeight && (
            <div>
              <span className="text-stone-muted text-[10px] uppercase block">Seat Height</span>
              <span className="font-medium text-charcoal">{dimensions.seatHeight}&quot;</span>
            </div>
          )}
          {dimensions.seatDepth && (
            <div>
              <span className="text-stone-muted text-[10px] uppercase block">Seat Depth</span>
              <span className="font-medium text-charcoal">{dimensions.seatDepth}&quot;</span>
            </div>
          )}
          {dimensions.armHeight && (
            <div>
              <span className="text-stone-muted text-[10px] uppercase block">Arm Height</span>
              <span className="font-medium text-charcoal">{dimensions.armHeight}&quot;</span>
            </div>
          )}
        </div>
      )}

      {/* Doorway Clearance Verification */}
      <div
        className={`p-4 rounded-sm border flex items-start gap-3 text-xs ${
          isDoorwayFeasible
            ? "bg-emerald-50/50 border-emerald-200 text-emerald-900"
            : "bg-amber-50/50 border-amber-200 text-amber-900"
        }`}
      >
        {isDoorwayFeasible ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
        )}
        <div className="space-y-1">
          <strong className="font-semibold uppercase tracking-wider block">
            Minimum Doorway Clearance: {dimensions.minDoorwayWidth}&quot;
          </strong>
          <p className="text-[11px] leading-relaxed">
            {isDoorwayFeasible
              ? "This piece comfortably clears standard residential doorway widths (32\"). Liftgate freight delivery includes pre-transit measurement verification."
              : "Warning: Requires at least " +
                dimensions.minDoorwayWidth +
                "\" door clearance. Please ensure hallways, stair landings, and elevators can accommodate crated packaging."}
          </p>
        </div>
      </div>
    </div>
  );
}
