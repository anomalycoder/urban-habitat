import { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { FurnitureCategory, RoomCategory } from "@/types";

interface MegaMenuProps {
  isOpen: boolean;
  activeTab: string | null;
  onClose: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onNavigate: (params: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => void;
}

interface MenuSection {
  title: string;
  items: {
    label: string;
    params: {
      room?: RoomCategory;
      category?: FurnitureCategory;
      collection?: string;
    };
  }[];
}

interface MenuData {
  col1: MenuSection;
  col2: MenuSection;
  col3: MenuSection;
  featured: {
    badge: string;
    title: string;
    description: string;
    imageUrl: string;
    params: {
      room?: RoomCategory;
      category?: FurnitureCategory;
      collection?: string;
    };
  };
}

const MENU_CONTENT: Record<string, MenuData> = {
  furniture: {
    col1: {
      title: "Seating & Lounging",
      items: [
        { label: "Sofas & Modular Sectionals", params: { category: "sofas" } },
        { label: "Lounge & Accent Chairs", params: { category: "chairs" } },
        { label: "Chaise Lounges & Daybeds", params: { category: "chairs" } },
        { label: "Benches & Upholstered Ottomans", params: { category: "chairs" } },
        { label: "Architectural Dining Chairs", params: { category: "chairs" } },
      ],
    },
    col2: {
      title: "Tables & Surfaces",
      items: [
        { label: "Solid Timber Dining Tables", params: { category: "tables" } },
        { label: "Travertine & Stone Coffee Tables", params: { category: "tables" } },
        { label: "Sculptural Accent & Side Tables", params: { category: "tables" } },
        { label: "Entryway & Living Consoles", params: { category: "tables" } },
        { label: "Architectural Work Desks", params: { category: "tables" } },
      ],
    },
    col3: {
      title: "Storage & Bedroom",
      items: [
        { label: "Minimalist Credenzas & Buffets", params: { category: "storage" } },
        { label: "Slatted Media Consoles", params: { category: "storage" } },
        { label: "Open Architectural Bookcases", params: { category: "storage" } },
        { label: "Low-Profile Platform Beds", params: { category: "beds" } },
        { label: "Nightstands & Wardrobes", params: { category: "storage" } },
      ],
    },
    featured: {
      badge: "Masterpiece",
      title: "Astral Lounge Chair",
      description: "Angular steam-bent smoked ash chassis holding full-grain Tuscan cognac leather slings.",
      imageUrl: "/product-chair-1.jpg",
      params: { category: "chairs" },
    },
  },

  rooms: {
    col1: {
      title: "Living Spaces",
      items: [
        { label: "Living Room Sanctuary", params: { room: "living" } },
        { label: "Minimalist Fireplace Lounges", params: { room: "living" } },
        { label: "Sunroom & Solarium", params: { room: "living" } },
        { label: "Open-Concept Great Rooms", params: { room: "living" } },
      ],
    },
    col2: {
      title: "Dining & Gatherings",
      items: [
        { label: "Formal Dining Halls", params: { room: "dining" } },
        { label: "Artisan Breakfast Nooks", params: { room: "dining" } },
        { label: "Wine Tasting & Bar Lounges", params: { room: "dining" } },
        { label: "Entertaining Buffets", params: { room: "dining" } },
      ],
    },
    col3: {
      title: "Rest & Study",
      items: [
        { label: "Master Bedroom Retreat", params: { room: "bedroom" } },
        { label: "Architectural Home Office", params: { room: "office" } },
        { label: "Terrace & Veranda", params: { room: "outdoor" } },
        { label: "Library & Private Reading Nook", params: { room: "office" } },
      ],
    },
    featured: {
      badge: "Room Tour",
      title: "The Oslo Living Atelier",
      description: "Curated with natural bleached oak, textured bouclé, and soft directional light.",
      imageUrl: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80",
      params: { room: "living" },
    },
  },

  collections: {
    col1: {
      title: "Design Movements",
      items: [
        { label: "The Nordic Edit", params: { collection: "The Nordic Edit" } },
        { label: "Kyoto Woodcraft Guild", params: { collection: "The Kyoto Edit" } },
        { label: "Monolith Travertine Series", params: { collection: "Monolith Stone" } },
        { label: "Paper & Acoustic MOLO Series", params: { collection: "Paper & Light" } },
      ],
    },
    col2: {
      title: "Artisan Workshops",
      items: [
        { label: "Nordic Atelier (Oslo, Norway)", params: { collection: "The Nordic Edit" } },
        { label: "Kyoto Woodcraft Guild (Kyoto, Japan)", params: { collection: "The Kyoto Edit" } },
        { label: "Carrara & Stone Studio (Tuscany, Italy)", params: { collection: "Monolith Stone" } },
      ],
    },
    col3: {
      title: "Material Focus",
      items: [
        { label: "Solid White Oak Heritage", params: { collection: "Solid Timber Heritage" } },
        { label: "Full-Grain Saddle Leather", params: { collection: "The Nordic Edit" } },
        { label: "Organic Ceramic Matte Oil Finishes", params: { collection: "The Kyoto Edit" } },
        { label: "Honed Roman Travertine", params: { collection: "Monolith Stone" } },
      ],
    },
    featured: {
      badge: "Curated Series",
      title: "Kyoto Sashimono Timber",
      description: "Centuries-old interlocking joinery crafted without metal fasteners or synthetic glues.",
      imageUrl: "https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=600&q=80",
      params: { collection: "The Kyoto Edit" },
    },
  },

  decor: {
    col1: {
      title: "Sculptural Lighting",
      items: [
        { label: "Suspended Pendants & Chandeliers", params: { category: "lighting" } },
        { label: "Architectural Floor Columns", params: { category: "lighting" } },
        { label: "Matted Ceramic Table Lamps", params: { category: "lighting" } },
        { label: "Washi Paper Diffusers", params: { category: "lighting" } },
      ],
    },
    col2: {
      title: "Objects & Ceramics",
      items: [
        { label: "Hand-Thrown Stoneware Vases", params: { category: "decor" } },
        { label: "Travertine Centerpiece Vessels", params: { category: "decor" } },
        { label: "Brushed Bronze Catchalls & Trays", params: { category: "decor" } },
        { label: "Architectural Stone Bookends", params: { category: "decor" } },
      ],
    },
    col3: {
      title: "Textiles & Rugs",
      items: [
        { label: "High-Pile New Zealand Wool Rugs", params: { category: "decor" } },
        { label: "Washed Belgian Linen Throws", params: { category: "decor" } },
        { label: "Tactile Bouclé Cushions", params: { category: "decor" } },
        { label: "Organic Felt Wall Hangings", params: { category: "decor" } },
      ],
    },
    featured: {
      badge: "Artisan Decor",
      title: "MOLO Paper Accordion Luminary",
      description: "Micro-perforated honeycombed kraft paper diffusing a warm architectural glow.",
      imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80",
      params: { category: "lighting" },
    },
  },

  outdoor: {
    col1: {
      title: "Terrace Lounging",
      items: [
        { label: "Teak Outdoor Lounge Sets", params: { room: "outdoor" } },
        { label: "Sunken Veranda Daybeds", params: { room: "outdoor" } },
        { label: "Weatherproof Deep Seating", params: { room: "outdoor" } },
        { label: "All-Weather Accent Stools", params: { room: "outdoor" } },
      ],
    },
    col2: {
      title: "Al Fresco Entertaining",
      items: [
        { label: "Solid Teak Trestle Dining Tables", params: { room: "outdoor" } },
        { label: "Woven Cord Exterior Dining Chairs", params: { room: "outdoor" } },
        { label: "Bar Carts & Beverage Stations", params: { room: "outdoor" } },
        { label: "Outdoor Serving Credenzas", params: { room: "outdoor" } },
      ],
    },
    col3: {
      title: "Architectural Elements",
      items: [
        { label: "Glass-Fiber Concrete Planters", params: { room: "outdoor" } },
        { label: "Architectural Corten Steel Fire Bowls", params: { room: "outdoor" } },
        { label: "Portable Recharging Lanterns", params: { room: "outdoor" } },
        { label: "Custom Weatherproof Marine Covers", params: { room: "outdoor" } },
      ],
    },
    featured: {
      badge: "Outdoor Living",
      title: "Veranda Teak Daybed",
      description: "FSC-certified marine-grade plantation teak with quick-dry reticulated foam.",
      imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
      params: { room: "outdoor" },
    },
  },

  deals: {
    col1: {
      title: "Studio Archives & Offers",
      items: [
        { label: "Archival Exhibition Floor Samples", params: { collection: "The Nordic Edit" } },
        { label: "Ready to Ship Quick-Dispatch Stock", params: { room: "living" } },
        { label: "Limited Edition Collector Prototypes", params: { collection: "The Kyoto Edit" } },
        { label: "End of Series Master Restock", params: { collection: "Monolith Stone" } },
      ],
    },
    col2: {
      title: "Client Privileges",
      items: [
        { label: "10% Off Orders Over $1,000 (Code ARCHITECT10)", params: {} },
        { label: "Complimentary Freight on Orders Over $2,500", params: {} },
        { label: "White-Glove Inside Placement Program", params: {} },
        { label: "Trade & Architectural Firm Accounts", params: {} },
      ],
    },
    col3: {
      title: "Shop by Category",
      items: [
        { label: "All Curated Sofas & Seating", params: { category: "sofas" } },
        { label: "Handcrafted Dining Tables", params: { category: "tables" } },
        { label: "Platform Beds & Casegoods", params: { category: "beds" } },
        { label: "Sculptural Lighting Accents", params: { category: "lighting" } },
      ],
    },
    featured: {
      badge: "Exclusive Privileges",
      title: "Architectural Vault Collection",
      description: "Limited quantities of premier prototypes and exhibition pieces ready for immediate white-glove installation.",
      imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80",
      params: {},
    },
  },
};

export function MegaMenu({
  isOpen,
  activeTab,
  onClose,
  onMouseEnter,
  onMouseLeave,
  onNavigate,
}: MegaMenuProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !activeTab) return null;

  const data = MENU_CONTENT[activeTab.toLowerCase()];
  if (!data) return null;

  const columns = [data.col1, data.col2, data.col3];

  return (
    <div
      id="mega-menu-panel"
      role="region"
      aria-label={`${activeTab} submenu`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave || onClose}
      className="absolute top-full left-0 w-full bg-white border-b border-border shadow-dropdown z-40 animate-in fade-in slide-in-from-top-1 duration-150"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 grid grid-cols-12 gap-8 items-start">
        {columns.map((col, colIdx) => (
          <div
            key={col.title}
            className="col-span-3 space-y-3 border-r border-border pr-6 h-full"
          >
            <span className="text-[10px] font-semibold uppercase tracking-widest text-stone-muted block">
              {col.title}
            </span>
            <ul className="space-y-1.5 text-xs">
              {col.items.map((item, idx) => (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(item.params);
                      onClose();
                    }}
                    className="group text-charcoal hover:text-terracotta transition-colors flex items-center justify-between w-full text-left font-medium py-1 rounded-sm"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-3 w-3 shrink-0 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Column 4: Featured Editorial Showcase */}
        <div className="col-span-3">
          <button
            type="button"
            onClick={() => {
              onNavigate(data.featured.params);
              onClose();
            }}
            className="group cursor-pointer space-y-2.5 text-left w-full block rounded-sm"
          >
            <div className="aspect-[4/3] overflow-hidden rounded-sm bg-parchment border border-border">
              <img
                src={data.featured.imageUrl}
                alt={data.featured.title}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  if (target.src !== "/product-chair-1.jpg") {
                    target.src = "/product-chair-1.jpg";
                  }
                }}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-semibold text-terracotta block">
                {data.featured.badge}
              </span>
              <h4 className="font-serif text-sm text-charcoal font-medium group-hover:text-terracotta transition-colors mt-0.5">
                {data.featured.title}
              </h4>
              <p className="text-[11px] text-stone-muted mt-0.5 line-clamp-2 leading-relaxed">
                {data.featured.description}
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
