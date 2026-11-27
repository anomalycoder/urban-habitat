import {
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
  FileText,
} from "lucide-react";
import { Order, OrderStatus } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { SafeImage } from "@/components/ui/SafeImage";
import { Button } from "@/components/ui/Button";

interface OrderCardProps {
  order: Order;
  onTrack: (order: Order) => void;
  onRequestCancel: (order: Order) => void;
  onRequestReturn: (order: Order) => void;
  onDownloadInvoice: (order: Order) => void;
}

function getStatusDisplay(status: OrderStatus) {
  switch (status) {
    case "delivered":
      return {
        label: "Delivered",
        Icon: CheckCircle2,
        className: "bg-emerald-50 text-emerald-900 border-emerald-200",
      };
    case "freight_dispatched":
    case "out_for_delivery":
      return {
        label: status === "out_for_delivery" ? "Out for Delivery" : "Dispatched",
        Icon: Truck,
        className: "bg-parchment text-terracotta-dark border-terracotta/30",
      };
    case "processing":
      return {
        label: "Processing",
        Icon: Clock,
        className: "bg-parchment text-charcoal border-border",
      };
    case "paid":
      return {
        label: "Payment Confirmed",
        Icon: CheckCircle2,
        className: "bg-parchment text-charcoal border-border",
      };
    case "return_requested":
      return {
        label: "Return Requested",
        Icon: RotateCcw,
        className: "bg-amber-50 text-amber-900 border-amber-200",
      };
    case "cancelled":
    case "refunded":
      return {
        label: status === "cancelled" ? "Cancelled" : "Refunded",
        Icon: XCircle,
        className: "bg-rose-50 text-rose-800 border-rose-200",
      };
    default:
      return {
        label: "Order Placed",
        Icon: Clock,
        className: "bg-parchment text-charcoal border-border",
      };
  }
}

export function OrderCard({
  order,
  onTrack,
  onRequestCancel,
  onRequestReturn,
  onDownloadInvoice,
}: OrderCardProps) {
  const statusInfo = getStatusDisplay(order.status);
  const StatusIcon = statusInfo.Icon;

  const canCancel = ["pending_payment", "paid", "processing"].includes(order.status);
  const canReturn = order.status === "delivered";
  const paymentStatusText =
    order.status === "pending_payment"
      ? "Pending Payment"
      : order.status === "cancelled" || order.status === "refunded"
      ? "Refunded / Void"
      : "Paid";

  return (
    <article className="bg-white border border-border p-5 sm:p-6 rounded-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono font-semibold text-sm text-charcoal">
              {order.orderNumber}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider rounded-sm border ${statusInfo.className}`}
            >
              <StatusIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{statusInfo.label}</span>
            </span>
          </div>
          <p className="text-xs text-stone-muted font-body">
            Placed on {new Date(order.createdAt).toLocaleDateString()} • Payment: {paymentStatusText} •{" "}
            <span className="capitalize">{order.deliveryTier.replace(/_/g, " ")}</span>
          </p>
        </div>

        <div className="text-left sm:text-right shrink-0">
          <span className="font-semibold text-base text-charcoal block">
            {formatCurrency(order.totalAmount)}
          </span>
          <span className="text-[11px] text-stone-muted">
            {order.items.length} {order.items.length === 1 ? "item" : "items"}
          </span>
        </div>
      </div>

      {/* Items */}
      <div className="divide-y divide-border/60">
        {order.items.map((item) => (
          <div key={item.id} className="py-3 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3.5 min-w-0">
              <SafeImage
                src={item.thumbnail}
                fallbackSrc="/product-sofa-1.jpg"
                alt={`${item.title} (${item.colorName})`}
                containerClassName="w-14 h-16 rounded-sm border border-border shrink-0"
                className="w-full h-full object-cover"
              />
              <div className="min-w-0">
                <p className="font-medium text-charcoal truncate">{item.title}</p>
                <p className="text-stone-muted mt-0.5">
                  Finish: {item.colorName} • Qty {item.quantity}
                </p>
              </div>
            </div>
            <span className="font-semibold text-charcoal shrink-0">
              {formatCurrency(item.totalPrice)}
            </span>
          </div>
        ))}
      </div>

      {/* Carrier & Actions */}
      <div className="bg-parchment p-3.5 sm:p-4 rounded-sm border border-border flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <Truck className="h-4 w-4 text-terracotta-dark shrink-0 stroke-[1.5]" />
          <div className="min-w-0">
            <span className="font-medium text-charcoal block truncate">
              {order.freightCarrier || "Freight Carrier"}
            </span>
            <span className="text-[11px] text-stone-muted block truncate">
              Tracking: {order.trackingNumber || "Assigned at dispatch"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onTrack(order)}
          >
            Track Shipment
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onDownloadInvoice(order)}
            className="gap-1.5"
          >
            <FileText className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Invoice</span>
          </Button>

          {canCancel && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onRequestCancel(order)}
              className="text-rose-700 hover:bg-rose-50"
            >
              Cancel Order
            </Button>
          )}

          {canReturn && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onRequestReturn(order)}
            >
              Request Return
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
