import { Trash2, Plus, Minus, AlertCircle } from "lucide-react";
import { CartItem as CartItemType } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { SafeImage } from "@/components/ui/SafeImage";

interface CartItemProps {
  item: CartItemType;
  variant?: "drawer" | "page";
  onNavigateProduct: (slug: string) => void;
  onUpdateQuantity: (variantId: string, quantity: number) => void;
  onRemove: (variantId: string) => void;
}

export function CartItem({
  item,
  variant = "drawer",
  onNavigateProduct,
  onUpdateQuantity,
  onRemove,
}: CartItemProps) {
  const isOutOfStock = item.inStock === false || (item.availableStock !== undefined && item.availableStock <= 0);
  const maxStock = item.availableStock ?? 99;
  const lineTotal = item.unitPrice * item.quantity;

  const imgSize = variant === "drawer" ? "w-20 h-24" : "w-24 h-28 sm:w-28 sm:h-32";

  return (
    <div className={`py-4 flex gap-4 ${variant === "page" ? "sm:py-6" : ""}`}>
      <button
        type="button"
        onClick={() => onNavigateProduct(item.slug)}
        className={`${imgSize} rounded-sm border border-border bg-parchment shrink-0 overflow-hidden cursor-pointer hover:opacity-90 transition-opacity`}
        aria-label={`View ${item.title}`}
      >
        <SafeImage
          src={item.thumbnail}
          fallbackSrc="/product-sofa-1.jpg"
          alt={`${item.title} in ${item.colorName}`}
          containerClassName="w-full h-full"
          className="w-full h-full object-cover object-center"
        />
      </button>

      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onNavigateProduct(item.slug)}
              className="text-left block w-full"
            >
              <h4
                className={`${
                  variant === "page" ? "text-sm sm:text-base" : "text-xs sm:text-sm"
                } font-medium text-charcoal hover:text-terracotta transition-colors truncate`}
                title={item.title}
              >
                {item.title}
              </h4>
            </button>

            <div className="flex items-center gap-2 mt-1 text-[11px] text-stone-muted">
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: item.hexColor }}
                aria-hidden="true"
              />
              <span className="truncate">
                {item.colorName}
                {variant === "page" && item.fabricName ? ` • ${item.fabricName}` : ""}
              </span>
            </div>

            {variant === "page" && (
              <p className="text-[11px] text-stone-muted mt-1">
                {item.dimensions.width}&quot; W &times; {item.dimensions.depth}&quot; D &times;{" "}
                {item.dimensions.height}&quot; H • {item.sellerName}
              </p>
            )}

            {isOutOfStock && (
              <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-rose-700 font-medium">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Currently out of stock</span>
              </p>
            )}
          </div>

          {variant === "page" && (
            <span className="text-sm sm:text-base font-semibold text-charcoal shrink-0">
              {formatCurrency(lineTotal)}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 pt-3">
          {/* Quantity Controls */}
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center border border-border rounded-sm bg-white">
              <button
                type="button"
                onClick={() => onUpdateQuantity(item.variantId, item.quantity - 1)}
                className="w-8 h-8 flex items-center justify-center hover:bg-parchment text-stone-muted hover:text-charcoal transition-colors"
                aria-label={`Decrease quantity for ${item.title}`}
              >
                <Minus className="h-3 w-3 stroke-[1.75]" />
              </button>
              <span
                className="w-8 text-center text-xs font-medium text-charcoal"
                aria-label={`Quantity: ${item.quantity}`}
              >
                {item.quantity}
              </span>
              <button
                type="button"
                disabled={item.quantity >= maxStock || isOutOfStock}
                onClick={() => onUpdateQuantity(item.variantId, item.quantity + 1)}
                className="w-8 h-8 flex items-center justify-center hover:bg-parchment text-stone-muted hover:text-charcoal disabled:opacity-40 transition-colors"
                aria-label={`Increase quantity for ${item.title}`}
              >
                <Plus className="h-3 w-3 stroke-[1.75]" />
              </button>
            </div>

            {item.availableStock !== undefined && item.availableStock <= 3 && item.availableStock > 0 && (
              <span className="text-[11px] text-terracotta-dark font-medium">
                {item.availableStock} left
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {variant === "drawer" && (
              <span className="text-xs sm:text-sm font-semibold text-charcoal">
                {formatCurrency(lineTotal)}
              </span>
            )}
            <button
              type="button"
              onClick={() => onRemove(item.variantId)}
              className="inline-flex items-center gap-1 text-xs text-stone-muted hover:text-rose-700 p-1.5 rounded-sm transition-colors"
              aria-label={`Remove ${item.title} from bag`}
            >
              <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
              {variant === "page" && <span className="hidden sm:inline">Remove</span>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
