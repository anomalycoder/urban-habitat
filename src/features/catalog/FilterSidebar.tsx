import { RotateCcw } from "lucide-react";
import { FurnitureCategory, ProductFilters, RoomCategory } from "@/types";

interface FilterSidebarProps {
  filters: ProductFilters;
  onChange: (newFilters: ProductFilters) => void;
  onReset: () => void;
  totalResults: number;
}

export function FilterSidebar({
  filters,
  onChange,
  onReset,
  totalResults,
}: FilterSidebarProps) {
  const rooms: { id: RoomCategory | "all"; label: string }[] = [
    { id: "all", label: "All Rooms" },
    { id: "living", label: "Living Room" },
    { id: "dining", label: "Dining Room" },
    { id: "bedroom", label: "Master Bedroom" },
    { id: "office", label: "Home Office" },
    { id: "outdoor", label: "Outdoor" },
  ];

  const categories: { id: FurnitureCategory | "all"; label: string }[] = [
    { id: "all", label: "All Categories" },
    { id: "sofas", label: "Sofas & Sectionals" },
    { id: "chairs", label: "Chairs & Seating" },
    { id: "tables", label: "Tables" },
    { id: "storage", label: "Storage & Credenzas" },
    { id: "beds", label: "Platform Beds" },
    { id: "lighting", label: "Lighting" },
    { id: "decor", label: "Decor & Objects" },
  ];

  const collections = [
    { id: "all", label: "All Collections" },
    { id: "The Nordic Edit", label: "The Nordic Edit" },
    { id: "Kyoto Minimalist", label: "Kyoto Woodcraft" },
    { id: "Monolith Stone", label: "Monolith Stone" },
  ];

  const hasActiveFilters =
    (filters.roomCategory && filters.roomCategory !== "all") ||
    (filters.category && filters.category !== "all") ||
    (filters.collection && filters.collection !== "all") ||
    filters.inStockOnly ||
    filters.readyToShipOnly ||
    filters.minPrice ||
    filters.maxPrice;

  return (
    <aside className="w-full space-y-8 select-none">
      {/* Header and Reset */}
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div>
          <h3 className="font-serif text-lg text-charcoal font-medium">Refine Selection</h3>
          <p className="text-xs text-stone-muted">{totalResults} architectural pieces</p>
        </div>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-terracotta hover:text-terracotta-dark font-semibold transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      {/* Room Category */}
      <div className="space-y-3">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-charcoal block">
          Room
        </span>
        <div className="space-y-1.5">
          {rooms.map((room) => (
            <label
              key={room.id}
              className="flex items-center justify-between text-xs text-charcoal hover:text-terracotta cursor-pointer py-1"
            >
              <span className={filters.roomCategory === room.id ? "font-bold text-terracotta" : "font-normal"}>
                {room.label}
              </span>
              <input
                type="radio"
                name="roomFilter"
                checked={filters.roomCategory === room.id || (!filters.roomCategory && room.id === "all")}
                onChange={() => onChange({ ...filters, roomCategory: room.id })}
                className="accent-charcoal"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Furniture Category */}
      <div className="space-y-3 pt-4 border-t border-border">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-charcoal block">
          Category
        </span>
        <div className="space-y-1.5">
          {categories.map((cat) => (
            <label
              key={cat.id}
              className="flex items-center justify-between text-xs text-charcoal hover:text-terracotta cursor-pointer py-1"
            >
              <span className={filters.category === cat.id ? "font-bold text-terracotta" : "font-normal"}>
                {cat.label}
              </span>
              <input
                type="radio"
                name="categoryFilter"
                checked={filters.category === cat.id || (!filters.category && cat.id === "all")}
                onChange={() => onChange({ ...filters, category: cat.id })}
                className="accent-charcoal"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Curated Collection */}
      <div className="space-y-3 pt-4 border-t border-border">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-charcoal block">
          Curated Collection
        </span>
        <div className="space-y-1.5">
          {collections.map((col) => (
            <label
              key={col.id}
              className="flex items-center justify-between text-xs text-charcoal hover:text-terracotta cursor-pointer py-1"
            >
              <span className={filters.collection === col.id ? "font-bold text-terracotta" : "font-normal"}>
                {col.label}
              </span>
              <input
                type="radio"
                name="collectionFilter"
                checked={filters.collection === col.id || (!filters.collection && col.id === "all")}
                onChange={() => onChange({ ...filters, collection: col.id })}
                className="accent-charcoal"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Availability Checks */}
      <div className="space-y-3 pt-4 border-t border-border">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-charcoal block">
          Availability
        </span>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs text-charcoal cursor-pointer">
            <input
              type="checkbox"
              checked={!!filters.inStockOnly}
              onChange={(e) =>
                onChange({ ...filters, inStockOnly: e.target.checked })
              }
              className="rounded-sm accent-charcoal"
            />
            <span>In Stock at Workshop</span>
          </label>

          <label className="flex items-center gap-2 text-xs text-charcoal cursor-pointer">
            <input
              type="checkbox"
              checked={!!filters.readyToShipOnly}
              onChange={(e) =>
                onChange({ ...filters, readyToShipOnly: e.target.checked })
              }
              className="rounded-sm accent-charcoal"
            />
            <span>Ready to Ship (&lt; 1 Week)</span>
          </label>
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-3 pt-4 border-t border-border">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-charcoal block">
          Price Range
        </span>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <label className="text-[10px] text-stone-muted block uppercase">Min ($)</label>
            <input
              type="number"
              placeholder="0"
              value={filters.minPrice || ""}
              onChange={(e) =>
                onChange({
                  ...filters,
                  minPrice: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              className="w-full h-9 px-2 border border-border rounded-sm text-xs bg-white focus:border-charcoal focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] text-stone-muted block uppercase">Max ($)</label>
            <input
              type="number"
              placeholder="10000"
              value={filters.maxPrice || ""}
              onChange={(e) =>
                onChange({
                  ...filters,
                  maxPrice: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              className="w-full h-9 px-2 border border-border rounded-sm text-xs bg-white focus:border-charcoal focus:outline-none"
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
