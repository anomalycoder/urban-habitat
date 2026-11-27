import { SpatialDimensions } from "@/types";
import { Info, AlertTriangle } from "lucide-react";

interface DimensionViewerProps {
  dimensions: SpatialDimensions;
  diagramUrl?: string;
  productTitle?: string;
}

export function DimensionViewer({
  dimensions,
  diagramUrl,
  productTitle,
}: DimensionViewerProps) {
  const isDoorwayFeasible = dimensions.minDoorwayWidth <= 32;
  const unitLabel = dimensions.unit === "cm" ? "cm" : '"';

  return (
    <section
      aria-labelledby="dimensions-heading"
      className="bg-white border border-border p-6 sm:p-8 rounded-sm space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-border pb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
            Specifications
          </span>
          <h2
            id="dimensions-heading"
            className="font-serif text-xl sm:text-2xl text-charcoal font-normal mt-0.5"
          >
            Dimensions &amp; Spatial Fit
          </h2>
        </div>
        <span className="text-[11px] uppercase tracking-wider text-stone-muted font-medium">
          Measured in {dimensions.unit === "cm" ? "Centimeters" : "Inches"}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={diagramUrl ? "lg:col-span-8 space-y-5" : "lg:col-span-12 space-y-5"}>
          {/* Primary 4-column (2-column on mobile) Measurements */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs">
            <div className="bg-parchment p-3.5 rounded-sm border border-border/70">
              <span className="text-stone-muted uppercase tracking-wider text-[10px] block">
                Width
              </span>
              <span className="font-semibold text-base text-charcoal mt-0.5 block">
                {dimensions.width}{unitLabel}
              </span>
            </div>

            <div className="bg-parchment p-3.5 rounded-sm border border-border/70">
              <span className="text-stone-muted uppercase tracking-wider text-[10px] block">
                Depth
              </span>
              <span className="font-semibold text-base text-charcoal mt-0.5 block">
                {dimensions.depth}{unitLabel}
              </span>
            </div>

            <div className="bg-parchment p-3.5 rounded-sm border border-border/70">
              <span className="text-stone-muted uppercase tracking-wider text-[10px] block">
                Height
              </span>
              <span className="font-semibold text-base text-charcoal mt-0.5 block">
                {dimensions.height}{unitLabel}
              </span>
            </div>

            <div className="bg-parchment p-3.5 rounded-sm border border-border/70">
              <span className="text-stone-muted uppercase tracking-wider text-[10px] block">
                Weight
              </span>
              <span className="font-semibold text-base text-charcoal mt-0.5 block">
                {dimensions.weightLbs} lbs
              </span>
            </div>
          </div>

          {/* Secondary Seating Measurements */}
          {(dimensions.seatHeight || dimensions.seatDepth || dimensions.armHeight) && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs border-t border-border pt-4">
              {dimensions.seatHeight && (
                <div>
                  <span className="text-stone-muted text-[10px] uppercase tracking-wider block">
                    Seat Height
                  </span>
                  <span className="font-medium text-charcoal mt-0.5 block">
                    {dimensions.seatHeight}{unitLabel}
                  </span>
                </div>
              )}
              {dimensions.seatDepth && (
                <div>
                  <span className="text-stone-muted text-[10px] uppercase tracking-wider block">
                    Seat Depth
                  </span>
                  <span className="font-medium text-charcoal mt-0.5 block">
                    {dimensions.seatDepth}{unitLabel}
                  </span>
                </div>
              )}
              {dimensions.armHeight && (
                <div>
                  <span className="text-stone-muted text-[10px] uppercase tracking-wider block">
                    Arm Height
                  </span>
                  <span className="font-medium text-charcoal mt-0.5 block">
                    {dimensions.armHeight}{unitLabel}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Restrained Doorway & Clearance Guidance */}
          {dimensions.minDoorwayWidth > 0 && (
            <div
              className={`p-4 rounded-sm border flex items-start gap-3 text-xs ${
                isDoorwayFeasible
                  ? "bg-parchment border-border text-charcoal"
                  : "bg-amber-50/70 border-amber-200 text-amber-950"
              }`}
            >
              {isDoorwayFeasible ? (
                <Info className="h-4 w-4 text-charcoal shrink-0 mt-0.5 stroke-[1.5]" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5 stroke-[1.5]" />
              )}
              <div className="space-y-1">
                <strong className="font-semibold uppercase tracking-wider block text-[11px]">
                  Minimum Doorway Clearance: {dimensions.minDoorwayWidth}{unitLabel}
                </strong>
                <p className="text-xs font-body text-stone-muted leading-relaxed">
                  {isDoorwayFeasible
                    ? "Comfortably clears standard residential doorway widths (32\"). Verify elevator and stairwell turns prior to scheduled delivery."
                    : `Warning: Requires at least ${dimensions.minDoorwayWidth}" door clearance. Please verify hallways, stair landings, and elevator dimensions before delivery.`}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Optional Distinct Product Diagram */}
        {diagramUrl && (
          <div className="lg:col-span-4">
            <div className="aspect-[4/3] rounded-sm overflow-hidden border border-border bg-parchment">
              <img
                src={diagramUrl}
                alt={`${productTitle || "Product"} dimension reference`}
                loading="lazy"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
