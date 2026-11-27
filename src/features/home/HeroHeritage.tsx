import { FC } from "react";

interface HeroHeritageProps {
  onNavigateCatalog?: () => void;
}

/**
 * Design 2: "Heritage Modern"
 * - Clean white background (no background color change)
 * - Single-line headline spanning across the image: "HERITAGE CRAFTED FOR MODERN LIVING"
 * - Natural single spaces between words (no artificial large gaps)
 * - Solid black, refined semi-bold weight (less bold, sleek modern editorial)
 * - Positioned exactly below the header with minimal gap
 * - Inset photographic living sanctuary framed to remaining vertical height inside 100vh
 * - Below on the left bottom: subtle curated subtext
 * - Below on the right bottom: solid black CTA button "Explore our collections →"
 * - Total section height is exactly 100vh combined with the header
 */
export const HeroHeritage: FC<HeroHeritageProps> = ({ onNavigateCatalog }) => {
  return (
    <section className="w-full h-[calc(100vh-5rem)] max-h-[calc(100vh-5rem)] bg-white flex flex-col justify-between overflow-hidden pb-2.5 sm:pb-3.5">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-between">
        {/* 1. Single-Line Headline with Natural Normal Spacing Between Words */}
        <div className="pt-1.5 sm:pt-2 pb-1.5 sm:pb-2 shrink-0 overflow-hidden">
          <h1 className="font-sans font-semibold text-black uppercase tracking-tight text-[clamp(1.15rem,4.45vw,3.95rem)] leading-none whitespace-nowrap select-none">
            HERITAGE CRAFTED FOR MODERN LIVING
          </h1>
        </div>

        {/* 2. Framed Photographic Living Sanctuary (Takes remaining height inside 100vh) */}
        <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-stone-100">
          <img
            src="/hero-heritage.jpg"
            alt="Heritage modern living space with illuminated wooden shelving, curved floor lamp, and mountain dusk view"
            className="w-full h-full object-cover object-center transition-transform duration-1000 ease-out"
          />
        </div>

        {/* 3. Bottom Row: Left-Bottom Subtext & Right-Bottom CTA Button */}
        <div className="pt-2 sm:pt-2.5 shrink-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          {/* Below on the Left Bottom: Kept Subtext */}
          <p className="text-xs sm:text-sm font-light text-stone-500 leading-relaxed tracking-wide max-w-sm sm:max-w-md select-none">
            Tactile bouclé and handcrafted solid timber <br className="hidden sm:inline" />
            curated for architectural contemplation.
          </p>

          {/* Below on the Right Bottom: Solid Black CTA Button */}
          <button
            onClick={() => onNavigateCatalog && onNavigateCatalog()}
            className="group inline-flex items-center justify-center gap-2.5 bg-black text-white hover:bg-neutral-800 active:scale-[0.99] transition-all duration-200 px-5 py-2.5 sm:px-7 sm:py-3 text-xs sm:text-sm font-medium tracking-wide shadow-xs cursor-pointer shrink-0"
          >
            <span>Explore our collections</span>
            <span className="text-base leading-none transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
