import { CheckCircle2, Circle, XCircle, RotateCcw } from "lucide-react";
import { OrderStatus } from "@/types";

interface ShipmentTimelineProps {
  status: OrderStatus;
  carrier?: string;
}

const MILESTONES: { key: OrderStatus; label: string; detail: string }[] = [
  { key: "pending_payment", label: "Order Placed", detail: "Commission recorded" },
  { key: "paid", label: "Payment Confirmed", detail: "Authorization complete" },
  { key: "processing", label: "Processing", detail: "Craft & inspection" },
  { key: "freight_dispatched", label: "Dispatched", detail: "Handed to carrier" },
  { key: "out_for_delivery", label: "In Transit / Out for Delivery", detail: "En route to destination" },
  { key: "delivered", label: "Delivered", detail: "Placement completed" },
];

const STATUS_RANK: Record<OrderStatus, number> = {
  pending_payment: 0,
  paid: 1,
  processing: 2,
  freight_dispatched: 3,
  out_for_delivery: 5,
  delivered: 5,
  cancelled: -1,
  return_requested: 5,
  refunded: -1,
};

export function ShipmentTimeline({ status, carrier }: ShipmentTimelineProps) {
  if (status === "cancelled" || status === "refunded") {
    return (
      <div className="p-3.5 bg-parchment border border-border rounded-sm flex items-center gap-2.5 text-xs text-charcoal">
        <XCircle className="h-4 w-4 text-rose-700 shrink-0" />
        <span>
          Order status: <strong className="capitalize">{status.replace(/_/g, " ")}</strong>
        </span>
      </div>
    );
  }

  const currentRank = STATUS_RANK[status] ?? 0;

  return (
    <div className="space-y-3" aria-label="Shipment timeline">
      {status === "return_requested" && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-sm flex items-center gap-2 text-xs text-amber-950">
          <RotateCcw className="h-4 w-4 text-amber-700 shrink-0" />
          <span>Return pickup requested after delivery.</span>
        </div>
      )}

      <div className="space-y-3">
        {MILESTONES.map((step, index) => {
          const isCompleted = index <= currentRank;
          const isCurrent = index === currentRank;
          return (
            <div key={step.key} className="flex items-start gap-3 text-xs">
              <div className="mt-0.5 shrink-0">
                {isCompleted ? (
                  <CheckCircle2
                    className={`h-4 w-4 ${
                      isCurrent ? "text-terracotta-dark" : "text-charcoal"
                    }`}
                  />
                ) : (
                  <Circle className="h-4 w-4 text-stone-300" />
                )}
              </div>
              <div className="min-w-0">
                <p
                  className={`font-medium ${
                    isCompleted ? "text-charcoal" : "text-stone-400"
                  }`}
                >
                  {step.label}
                  {isCurrent && " (Current)"}
                </p>
                <p className="text-[11px] text-stone-muted">
                  {step.key === "freight_dispatched" && carrier ? carrier : step.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
