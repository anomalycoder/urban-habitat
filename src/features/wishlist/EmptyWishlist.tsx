import { Heart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";

interface EmptyWishlistProps {
  onExplore: () => void;
  compact?: boolean;
}

export function EmptyWishlist({ onExplore, compact = false }: EmptyWishlistProps) {
  return (
    <div
      className={`bg-parchment border border-border rounded-sm overflow-hidden grid grid-cols-1 ${
        compact ? "md:grid-cols-12" : "md:grid-cols-12"
      } items-center`}
    >
      <div className="md:col-span-7 p-8 sm:p-12 space-y-4 text-left">
        <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-widest text-stone-muted font-semibold">
          <Heart className="h-3.5 w-3.5 text-terracotta stroke-[1.5]" />
          <span>Saved Collection</span>
        </div>

        <h3 className="font-serif text-2xl sm:text-3xl text-charcoal font-normal leading-tight">
          A space for pieces you love.
        </h3>

        <p className="text-xs sm:text-sm font-body text-stone-muted leading-relaxed max-w-md">
          Save your favourite furniture and return whenever you&apos;re ready to make it yours.
        </p>

        <div className="pt-2">
          <Button variant="primary" size="md" onClick={onExplore} className="gap-2">
            <span>Explore Furniture</span>
            <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
          </Button>
        </div>
      </div>

      <div className="md:col-span-5 h-56 sm:h-64 md:h-full min-h-[240px]">
        <SafeImage
          src="/hero-curated-1.jpg"
          fallbackSrc="/product-sofa-1.jpg"
          alt="Curated living space with curved bouclé sectional and travertine table"
          containerClassName="w-full h-full"
          className="w-full h-full object-cover object-center"
        />
      </div>
    </div>
  );
}
