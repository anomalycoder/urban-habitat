import React, { useState, useEffect, useRef } from "react";
import { Maximize2, X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { ProductVariant } from "@/types";
import { Badge } from "@/components/ui/Badge";

interface ProductGalleryProps {
  variant: ProductVariant;
  title: string;
  badgeLabel?: string | null;
}

interface GallerySlide {
  id: string;
  label: string;
  url: string;
}

export function ProductGallery({ variant, title, badgeLabel }: ProductGalleryProps) {
  // Build deduplicated gallery slides belonging strictly to this variant
  const rawSlides: GallerySlide[] = [
    { id: "hero", label: "Front View", url: variant?.images?.hero || "/product-sofa-1.jpg" },
    { id: "angle", label: "Alternate Angle", url: variant?.images?.alternateAngle || "" },
    { id: "room", label: "Room Context", url: variant?.images?.roomContext || "" },
    { id: "texture", label: "Material Detail", url: variant?.images?.textureCloseUp || "" },
    { id: "dims", label: "Side / Proportions", url: variant?.images?.dimensionDiagram || "" },
  ];

  const seenUrls = new Set<string>();
  const images = rawSlides.filter((s) => {
    if (!s.url || seenUrls.has(s.url)) return false;
    seenUrls.add(s.url);
    return true;
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const touchStartXRef = useRef<number | null>(null);

  // Reset to primary view when variant changes
  useEffect(() => {
    setActiveIndex(0);
  }, [variant?.id]);

  // Keyboard navigation for gallery & fullscreen lightbox
  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsLightboxOpen(false);
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
      }
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % images.length);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isLightboxOpen, images.length]);

  const activeImage = images[activeIndex] || images[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - left) / width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - top) / height) * 100));
    setMousePos({ x, y });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || images.length <= 1) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) handleNext();
      else handlePrev();
    }
  };

  return (
    <div
      className="space-y-3 sm:space-y-4"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") handlePrev();
        if (e.key === "ArrowRight") handleNext();
      }}
    >
      {/* Main High-Resolution Viewport */}
      <div
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-[4/5] w-full overflow-hidden bg-parchment rounded-sm border border-border group cursor-crosshair select-none"
      >
        <img
          src={activeImage.url}
          alt={`${title} (${variant?.colorName || "Standard"}) — ${activeImage.label}`}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (target.src !== "/product-sofa-1.jpg") {
              target.src = "/product-sofa-1.jpg";
            }
          }}
          style={
            isZoomed
              ? {
                  transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
                  transform: "scale(1.85)",
                }
              : { transform: "scale(1)" }
          }
          className="w-full h-full object-cover object-center transition-transform duration-150 ease-out motion-reduce:transition-none motion-reduce:transform-none"
        />

        {/* Single Restrained Badge */}
        {badgeLabel && (
          <div className="absolute top-3.5 left-3.5 z-10 pointer-events-none">
            <Badge
              variant="neutral"
              className="bg-white/95 text-charcoal border border-border/80 text-[10px] tracking-[0.12em] font-medium"
            >
              {badgeLabel}
            </Badge>
          </div>
        )}

        {/* Mobile/Keyboard Carousel Controls */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-border text-charcoal flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity z-10"
            >
              <ChevronLeft className="h-4 w-4 stroke-[1.5]" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-border text-charcoal flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity z-10"
            >
              <ChevronRight className="h-4 w-4 stroke-[1.5]" />
            </button>
          </>
        )}

        {/* Subtle Lightbox & Zoom Controls */}
        <div className="absolute bottom-3.5 right-3.5 flex items-center gap-2 z-10">
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/90 border border-border rounded-sm text-[11px] text-stone-muted pointer-events-none">
            <ZoomIn className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Hover to zoom</span>
          </span>
          <button
            type="button"
            onClick={() => setIsLightboxOpen(true)}
            aria-label="Open fullscreen image gallery"
            className="p-2 bg-white/95 text-charcoal border border-border rounded-sm hover:border-charcoal transition-colors"
          >
            <Maximize2 className="h-4 w-4 stroke-[1.5]" />
          </button>
        </div>
      </div>

      {/* Scrollable Thumbnail Strip */}
      {images.length > 1 && (
        <div
          role="tablist"
          aria-label="Product angles"
          className="flex overflow-x-auto sm:grid sm:grid-cols-5 gap-2.5 pb-1 no-scrollbar"
        >
          {images.map((img, idx) => {
            const isActive = activeIndex === idx;
            return (
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View ${img.label}`}
                key={img.id}
                onClick={() => setActiveIndex(idx)}
                className={`w-16 sm:w-full shrink-0 aspect-square rounded-sm overflow-hidden border transition-all ${
                  isActive
                    ? "border-charcoal ring-1 ring-charcoal opacity-100"
                    : "border-border opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={img.url}
                  alt={img.label}
                  loading="lazy"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    if (target.src !== "/product-sofa-1.jpg") {
                      target.src = "/product-sofa-1.jpg";
                    }
                  }}
                  className="w-full h-full object-cover object-center"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} fullscreen gallery`}
          className="fixed inset-0 z-50 bg-charcoal/95 flex flex-col justify-between p-4 sm:p-6"
        >
          <div className="flex justify-between items-center text-white">
            <div>
              <span className="font-serif text-base sm:text-lg block">{title}</span>
              <span className="text-xs text-stone-400">
                {activeImage.label} ({activeIndex + 1} of {images.length})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Close fullscreen gallery"
              className="p-2 text-stone-300 hover:text-white rounded-sm hover:bg-white/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center p-2 sm:p-6 overflow-hidden">
            {images.length > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous fullscreen image"
                className="absolute left-2 sm:left-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            <img
              src={activeImage.url}
              alt={`${title} — ${activeImage.label}`}
              className="max-h-[78vh] max-w-full object-contain rounded-sm"
            />
            {images.length > 1 && (
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next fullscreen image"
                className="absolute right-2 sm:right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex justify-center gap-2.5 overflow-x-auto py-1">
              {images.map((img, idx) => (
                <button
                  type="button"
                  key={img.id}
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Select ${img.label}`}
                  className={`w-14 h-14 rounded-sm overflow-hidden border shrink-0 transition-opacity ${
                    activeIndex === idx
                      ? "border-white ring-2 ring-terracotta opacity-100"
                      : "border-stone-700 opacity-55 hover:opacity-90"
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
