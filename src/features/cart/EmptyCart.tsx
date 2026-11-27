import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";

interface EmptyCartProps {
  onExplore: () => void;
  onDiscoverNewArrivals: () => void;
  compact?: boolean;
}

export function EmptyCart({
  onExplore,
  onDiscoverNewArrivals,
  compact = false,
}: EmptyCartProps) {
  return (
    <div
      className={`${
        compact ? "py-10 px-2" : "py-14 px-6 bg-parchment border border-border rounded-sm"
      } text-center flex flex-col items-center space-y-5`}
    >
      <div className="w-28 h-32 rounded-sm overflow-hidden border border-border bg-parchment shrink-0">
        <SafeImage
          src="/product-chair-1.jpg"
          fallbackSrc="/product-sofa-1.jpg"
          alt="Astral Architectural Lounge Chair"
          containerClassName="w-full h-full"
          className="w-full h-full object-cover object-center"
        />
      </div>

      <div className="space-y-2 max-w-xs">
        <h3 className="font-serif text-xl sm:text-2xl text-charcoal font-normal leading-snug">
          Your next favourite piece awaits.
        </h3>
        <p className="text-xs sm:text-sm font-body text-stone-muted leading-relaxed">
          Explore thoughtfully selected furniture for every corner of your home.
        </p>
      </div>

      <div className="flex flex-col items-center gap-3 pt-1">
        <Button type="button" variant="primary" size="md" onClick={onExplore} className="gap-2">
          <span>Explore the Collection</span>
          <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
        </Button>
        <button
          type="button"
          onClick={onDiscoverNewArrivals}
          className="text-xs font-medium text-charcoal hover:text-terracotta underline underline-offset-4 transition-colors"
        >
          Discover New Arrivals
        </button>
      </div>
    </div>
  );
}
