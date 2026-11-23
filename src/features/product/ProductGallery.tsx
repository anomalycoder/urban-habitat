import { useState } from "react";
import { Maximize2, X } from "lucide-react";
import { ProductVariant } from "@/types";

interface ProductGalleryProps {
  variant: ProductVariant;
  title: string;
}

export function ProductGallery({ variant, title }: ProductGalleryProps) {
  const images = [
    { id: "hero", label: "Studio Silhouette", url: variant.images.hero },
    { id: "room", label: "In Room Context", url: variant.images.roomContext },
    { id: "texture", label: "Material Macro", url: variant.images.textureCloseUp },
    { id: "angle", label: "Profile View", url: variant.images.alternateAngle },
    { id: "dims", label: "Isometric Specs", url: variant.images.dimensionDiagram },
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const activeImage = images[activeIndex] || images[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  return (
    <div className="space-y-4">
      {/* Main Viewport Container */}
      <div
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
        className="relative aspect-[4/5] w-full overflow-hidden bg-parchment rounded-sm border border-border/80 group cursor-crosshair select-none"
      >
        <img
          src={activeImage.url}
          alt={`${title} — ${activeImage.label}`}
          style={
            isZoomed
              ? {
                  transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
                  transform: "scale(1.9)",
                }
              : { transform: "scale(1)" }
          }
          className="w-full h-full object-cover transition-transform duration-150 ease-out"
        />

        {/* View mode label */}
        <div className="absolute top-4 left-4 bg-charcoal/80 text-parchment text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-sm pointer-events-none backdrop-blur-sm">
          {activeImage.label}
        </div>

        {/* Lightbox Trigger */}
        <button
          onClick={() => setIsLightboxOpen(true)}
          aria-label="Expand image to fullscreen"
          className="absolute bottom-4 right-4 p-2.5 bg-white/90 text-charcoal rounded-sm shadow-subtle hover:bg-white hover:text-terracotta transition-colors backdrop-blur-sm"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {/* Thumbnails Navigation Row */}
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {images.map((img, idx) => (
          <button
            key={img.id}
            onClick={() => setActiveIndex(idx)}
            className={`aspect-square rounded-sm overflow-hidden border transition-all ${
              activeIndex === idx
                ? "ring-2 ring-charcoal ring-offset-1 border-transparent opacity-100"
                : "border-border opacity-70 hover:opacity-100"
            }`}
          >
            <img
              src={img.url}
              alt={img.label}
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>

      {/* Fullscreen Lightbox */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal/95 backdrop-blur-md flex flex-col justify-between p-6 animate-in fade-in duration-200">
          <div className="flex justify-between items-center text-white">
            <span className="font-serif text-lg">
              {title} • {activeImage.label}
            </span>
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="p-2 text-stone-400 hover:text-white rounded-sm hover:bg-white/10"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
            <img
              src={activeImage.url}
              alt={title}
              className="max-h-[85vh] max-w-full object-contain rounded-sm"
            />
          </div>

          <div className="flex justify-center gap-3">
            {images.map((img, idx) => (
              <button
                key={img.id}
                onClick={() => setActiveIndex(idx)}
                className={`w-14 h-14 rounded-sm overflow-hidden border ${
                  activeIndex === idx ? "ring-2 ring-terracotta" : "opacity-50"
                }`}
              >
                <img src={img.url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
