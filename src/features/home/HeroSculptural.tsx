import { FC, useState, useEffect } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { RoomCategory } from "@/types";

interface HeroSlide {
  id: string;
  line1: string;
  line2: string;
  subtext: string;
  buttonText: string;
  room?: RoomCategory;
  collection?: string;
  image: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "winter-collection",
    line1: "New Collection",
    line2: "Quiet Luxury",
    subtext: "Discover tactile bouclé natural timber grains and architectural finishes",
    buttonText: "Explore Collection",
    room: "living",
    collection: "The Living Collection",
    image: "/hero-winter-sofa.jpg",
    alt: "Luxury living room with modern oatmeal sectional sofa, glowing mushroom lamp, and dusk winter forest view",
  },
  {
    id: "the-art-within",
    line1: "The Art Within",
    line2: "Natural Grains",
    subtext: "Handcrafted cane weaving panels solid walnut joinery and emerald velvet",
    buttonText: "Shop The Suite",
    room: "bedroom",
    collection: "The Bedroom Retreat",
    image: "/hero-cane-bed.jpg",
    alt: "Master bedroom suite with handcrafted cane-weaving wooden bed, emerald velvet, and brass bedside lamps",
  },
  {
    id: "monolithic-dining",
    line1: "Special Offers",
    line2: "Modern Living",
    subtext: "Monolithic travertine tables natural ashwood and sculpted leather seating",
    buttonText: "Explore Dining",
    room: "dining",
    collection: "The Dining Collection",
    image: "/hero-luxury-dining.jpg",
    alt: "Architectural dining room with monolithic travertine table, curved cane chairs, and warm ambient light",
  },
  {
    id: "sunlit-sanctuary",
    line1: "Curated Spaces",
    line2: "Timeless Craft",
    subtext: "Curvilinear lounge seating fluted credenzas and golden architectural warmth",
    buttonText: "Shop Living",
    room: "living",
    collection: "The Living Collection",
    image: "/hero-luxury-lounge.jpg",
    alt: "Curved cream bouclé lounge sanctuary with fluted walnut credenza and golden light from arched door",
  },
];

interface HeroSculpturalProps {
  onNavigateCatalog?: (params?: { room?: RoomCategory; collection?: string }) => void;
}

/**
 * Design 1: "Curated Hero"
 * - Headline uses Didone / Modern Serif typography (Bodoni Moda) with high stroke contrast and hairline serifs
 * - Vertically centered left-side cluster: Two-line header, refined subtext, and tailored CTA button
 * - Bespoke photorealistic backgrounds tailored with left-side negative space
 * - Slide change arrow buttons (< and >) on the right side below
 * - Symmetrical 24px white framing on left, bottom, and right (with scrollbar)
 * - Zero punctuation in headings (no commas or periods)
 * - Slow, peaceful transitions (8s interval, 1800ms gentle crossfade, slow scale motion)
 */
export const HeroSculptural: FC<HeroSculpturalProps> = ({ onNavigateCatalog }) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Slow, relaxed rotation (8 seconds per slide, pauses on hover)
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 8000);

    return () => clearInterval(timer);
  }, [isPaused]);

  const handlePrev = () => {
    setCurrentSlideIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      aria-label="Featured collections"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") handlePrev();
        if (e.key === "ArrowRight") handleNext();
      }}
      className="relative h-[calc(100vh-4rem)] min-h-[520px] max-h-[860px] w-full bg-white overflow-hidden p-0 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Image Container with Responsive White Framing */}
      <div
        className="relative w-full h-full overflow-hidden border-t-0 border-white"
        style={{
          borderLeftWidth: "var(--hero-border-width, 24px)",
          borderBottomWidth: "var(--hero-border-width, 24px)",
          borderRightWidth: "var(--hero-border-width, 24px)",
          borderTopWidth: "0px",
        }}
      >
        {/* Curated Images with Slow Gentle Motion & Unhurried Crossfade */}
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === currentSlideIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 w-full h-full transition-opacity duration-[1600ms] ease-in-out motion-reduce:transition-none ${
                isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <img
                src={slide.image}
                alt={slide.alt}
                className={`w-full h-full object-cover object-center transition-transform duration-[8500ms] ease-out motion-reduce:transition-none motion-reduce:scale-100 ${
                  isActive ? "scale-[1.02]" : "scale-100"
                }`}
              />
              {/* Subtle dark gradient scrim only on left/bottom to maintain text contrast */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
            </div>
          );
        })}

        {/* Left Side: Vertically Centered Text, Subtext & CTA */}
        <div className="absolute top-1/2 -translate-y-1/2 left-6 sm:left-12 lg:left-16 z-20 max-w-sm sm:max-w-md lg:max-w-lg pr-6">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === currentSlideIndex;
            return (
              <div
                key={`text-${slide.id}`}
                aria-hidden={!isActive}
                className={`transition-all duration-700 ease-out motion-reduce:transition-none flex flex-col items-start ${
                  isActive
                    ? "opacity-100 translate-y-0 relative pointer-events-auto"
                    : "opacity-0 -translate-y-2 absolute inset-0 pointer-events-none"
                }`}
              >
                <h1 className="font-cinzel text-3xl sm:text-4xl lg:text-[3.125rem] font-normal leading-[1.12] tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                  {slide.line1} <br />
                  <span className="font-normal text-white/95">
                    {slide.line2}
                  </span>
                </h1>

                <p className="text-xs sm:text-sm font-body font-normal text-white/90 leading-relaxed tracking-wide pt-3 max-w-sm sm:max-w-md drop-shadow-[0_1px_6px_rgba(0,0,0,0.4)]">
                  {slide.subtext}
                </p>

                <div className="pt-5">
                  <button
                    type="button"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() =>
                      onNavigateCatalog &&
                      onNavigateCatalog({
                        room: slide.room,
                        collection: slide.collection,
                      })
                    }
                    className="group inline-flex items-center justify-center gap-2.5 h-11 bg-[#191919]/90 hover:bg-[#191919] text-white text-xs tracking-wider uppercase font-medium px-6 rounded-sm transition-colors duration-200 cursor-pointer border border-white/25 hover:border-white/50"
                  >
                    <span>{slide.buttonText}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Side Below: Slide Navigation Controls */}
        <div className="absolute bottom-5 sm:bottom-8 right-5 sm:right-8 z-30 flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-charcoal/55 hover:bg-charcoal/80 text-white flex items-center justify-center border border-white/30 transition-colors cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5 stroke-[1.5]" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-charcoal/55 hover:bg-charcoal/80 text-white flex items-center justify-center border border-white/30 transition-colors cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 stroke-[1.5]" />
          </button>
        </div>
      </div>
    </section>
  );
};
