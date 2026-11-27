import { ArrowLeft } from "lucide-react";
import { User } from "@/types";
import { SafeImage } from "@/components/ui/SafeImage";
import { AuthForm, AuthMode } from "./AuthForm";

interface AuthPageProps {
  initialMode?: AuthMode;
  sessionNotice?: string | null;
  onSuccess: (user: User) => void;
  onReturnToStorefront: () => void;
}

export function AuthPage({
  initialMode = "login",
  sessionNotice,
  onSuccess,
  onReturnToStorefront,
}: AuthPageProps) {
  return (
    <div className="min-h-screen bg-white grid grid-cols-1 lg:grid-cols-12">
      {/* Left: Editorial Furniture Photography & Brand Statement */}
      <div className="hidden lg:flex lg:col-span-6 relative bg-charcoal overflow-hidden flex-col justify-between p-12 text-white">
        <SafeImage
          src="/hero-living.jpg"
          fallbackSrc="/hero-winter-sofa.jpg"
          alt="Warm sunlit architectural living sanctuary"
          containerClassName="absolute inset-0 w-full h-full"
          className="w-full h-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-charcoal/40 pointer-events-none" />

        <div className="relative z-10">
          <button
            type="button"
            onClick={onReturnToStorefront}
            className="text-left group inline-flex flex-col"
          >
            <span className="font-cinzel text-2xl tracking-tight text-white">
              FURNIVIEW
            </span>
            <span className="text-[9px] tracking-[0.25em] text-stone-300 uppercase mt-1">
              Architectural Living
            </span>
          </button>
        </div>

        <div className="relative z-10 max-w-md space-y-3">
          <h2 className="font-serif text-3xl text-white font-normal leading-snug">
            Quiet materiality, curated for architectural interiors.
          </h2>
          <p className="text-xs font-body text-stone-200 leading-relaxed">
            Access your saved furniture collection, monitor scheduled freight deliveries, and manage your studio commissions in one place.
          </p>
        </div>
      </div>

      {/* Right: Clean Compact Authentication Panel */}
      <div className="lg:col-span-6 flex flex-col justify-between px-4 sm:px-8 lg:px-14 py-8 sm:py-12">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onReturnToStorefront}
            className="inline-flex items-center gap-1.5 text-xs text-stone-muted hover:text-charcoal transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Back to Storefront</span>
          </button>

          <span className="lg:hidden font-cinzel text-lg tracking-tight text-charcoal">
            FURNIVIEW
          </span>
        </div>

        <div className="py-8">
          <AuthForm
            initialMode={initialMode}
            sessionNotice={sessionNotice}
            onSuccess={onSuccess}
          />
        </div>

        <p className="text-[11px] text-stone-muted font-body text-center lg:text-left">
          Protected session authentication • FurniView Marketplace
        </p>
      </div>
    </div>
  );
}
