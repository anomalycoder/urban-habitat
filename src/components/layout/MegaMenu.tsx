import { ArrowRight } from "lucide-react";
import { FurnitureCategory, RoomCategory } from "@/types";

interface MegaMenuProps {
  isOpen: boolean;
  activeTab: string | null;
  onClose: () => void;
  onNavigate: (params: { room?: RoomCategory; category?: FurnitureCategory; collection?: string }) => void;
}

export function MegaMenu({ isOpen, activeTab, onClose, onNavigate }: MegaMenuProps) {
  if (!isOpen || !activeTab) return null;

  return (
    <div
      onMouseLeave={onClose}
      className="absolute top-full left-0 w-full bg-white border-b border-border shadow-dropdown z-40 animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-12 gap-8">
        {/* Column 1: Rooms / Main Categories */}
        <div className="col-span-3 space-y-4 border-r border-border pr-6">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted">
            Explore by Room
          </span>
          <ul className="space-y-2.5 text-sm">
            {[
              { id: "living", label: "Living Room Sanctuary" },
              { id: "dining", label: "Dining & Entertaining" },
              { id: "bedroom", label: "Master Bedroom Retreat" },
              { id: "office", label: "Architectural Home Office" },
              { id: "outdoor", label: "Terrace & Veranda" },
            ].map((room) => (
              <li key={room.id}>
                <button
                  onClick={() => {
                    onNavigate({ room: room.id as RoomCategory });
                    onClose();
                  }}
                  className="text-charcoal hover:text-terracotta transition-colors flex items-center justify-between w-full text-left font-medium"
                >
                  <span>{room.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 2: Furniture Categories */}
        <div className="col-span-3 space-y-4 border-r border-border pr-6">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted">
            Furniture Categories
          </span>
          <ul className="space-y-2.5 text-sm">
            {[
              { id: "sofas", label: "Sofas & Sectionals" },
              { id: "chairs", label: "Lounge & Accent Chairs" },
              { id: "tables", label: "Dining & Coffee Tables" },
              { id: "storage", label: "Credenzas & Cabinets" },
              { id: "beds", label: "Platform Beds" },
              { id: "lighting", label: "Sculptural Lighting" },
            ].map((cat) => (
              <li key={cat.id}>
                <button
                  onClick={() => {
                    onNavigate({ category: cat.id as FurnitureCategory });
                    onClose();
                  }}
                  className="text-charcoal hover:text-terracotta transition-colors text-left font-medium"
                >
                  {cat.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Curated Collections */}
        <div className="col-span-3 space-y-4 border-r border-border pr-6">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted">
            Curated Collections
          </span>
          <ul className="space-y-2.5 text-sm">
            {[
              { id: "The Nordic Edit", label: "The Nordic Edit" },
              { id: "Kyoto Minimalist", label: "Kyoto Woodcraft" },
              { id: "Monolith Stone", label: "Monolith Travertine Series" },
              { id: "Paper & Light", label: "MOLO Paper Aesthetics" },
            ].map((col) => (
              <li key={col.id}>
                <button
                  onClick={() => {
                    onNavigate({ collection: col.id });
                    onClose();
                  }}
                  className="text-charcoal hover:text-terracotta transition-colors text-left"
                >
                  {col.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Featured Editorial Teaser */}
        <div className="col-span-3">
          <div
            onClick={() => {
              onNavigate({ collection: "The Nordic Edit" });
              onClose();
            }}
            className="group cursor-pointer space-y-3"
          >
            <div className="aspect-[4/3] overflow-hidden rounded-sm bg-warm-stone/20">
              <img
                src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80"
                alt="Editorial living room curation"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-semibold text-terracotta">
                2026 Collection
              </span>
              <h4 className="font-serif text-base text-charcoal font-medium mt-0.5 group-hover:text-terracotta transition-colors">
                Tactile Bouclé & Natural White Oak
              </h4>
              <p className="text-xs text-stone-muted mt-1 line-clamp-2">
                Discover pieces shaped by Scandinavian master craftsmen.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
