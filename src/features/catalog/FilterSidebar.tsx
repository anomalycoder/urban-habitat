import { useState } from "react";
import { ChevronDown, RotateCcw, Check } from "lucide-react";
import { FurnitureCategory, ProductFilters, RoomCategory } from "@/types";

interface FilterSidebarProps {
  filters: ProductFilters;
  onChange: (newFilters: ProductFilters) => void;
  onReset: () => void;
  totalResults: number;
}

interface FilterSectionProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function FilterSection({ title, defaultOpen = true, children }: FilterSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-t border-border/80 pt-3.5 pb-1">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between py-1 text-left group focus:outline-none focus-visible:ring-1 focus-visible:ring-charcoal rounded-sm"
      >
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-charcoal group-hover:text-terracotta transition-colors">
          {title}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-stone-muted transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      {isOpen && <div className="pt-2 space-y-0.5">{children}</div>}
    </div>
  );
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
    { id: "bedroom", label: "Bedroom" },
    { id: "office", label: "Home Office" },
    { id: "outdoor", label: "Outdoor" },
  ];

  const categories: { id: FurnitureCategory | "all"; label: string }[] = [
    { id: "all", label: "All Categories" },
    { id: "sofas", label: "Sofas & Sectionals" },
    { id: "chairs", label: "Chairs & Seating" },
    { id: "tables", label: "Tables" },
    { id: "storage", label: "Storage & Credenzas" },
    { id: "beds", label: "Beds" },
    { id: "lighting", label: "Lighting" },
    { id: "decor", label: "Decor" },
  ];

  const collections = [
    { id: "all", label: "All Collections" },
    { id: "The Nordic Edit", label: "The Nordic Edit" },
    { id: "Kyoto Minimalist", label: "Kyoto Minimalist" },
    { id: "Monolith Stone", label: "Monolith Stone" },
  ];

  const hasActiveFilters = Boolean(
    (filters.roomCategory && filters.roomCategory !== "all") ||
      (filters.category && filters.category !== "all") ||
      (filters.collection && filters.collection !== "all") ||
      filters.inStockOnly ||
      filters.readyToShipOnly ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined ||
      filters.searchQuery
  );

  return (
    <aside aria-label="Catalogue filters" className="w-full space-y-3 select-none">
      {/* Compact Header & Reset */}
      <div className="flex items-center justify-between pb-1">
        <div className="flex items-baseline gap-2">
          <h2 className="font-serif text-base text-charcoal font-medium">Refine</h2>
          <span className="text-[11px] text-stone-muted">
            {totalResults} {totalResults === 1 ? "piece" : "pieces"}
          </span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-terracotta-dark hover:text-charcoal font-medium transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Room */}
      <FilterSection title="Room" defaultOpen>
        {rooms.map((room) => {
          const isSelected =
            filters.roomCategory === room.id ||
            (!filters.roomCategory && room.id === "all");
          return (
            <label
              key={room.id}
              className="flex items-center justify-between py-1 px-1.5 -mx-1.5 rounded-sm text-xs cursor-pointer hover:bg-parchment/70 transition-colors"
            >
              <span
                className={
                  isSelected
                    ? "font-medium text-charcoal"
                    : "font-normal text-stone-muted hover:text-charcoal"
                }
              >
                {room.label}
              </span>
              <input
                type="radio"
                name="roomFilter"
                checked={isSelected}
                onChange={() =>
                  onChange({ ...filters, roomCategory: room.id, page: 1 })
                }
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-colors ${
                  isSelected
                    ? "border-charcoal bg-charcoal"
                    : "border-warm-stone-dark/70 bg-white"
                }`}
              >
                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
              </span>
            </label>
          );
        })}
      </FilterSection>

      {/* Category */}
      <FilterSection title="Category" defaultOpen>
        {categories.map((cat) => {
          const isSelected =
            filters.category === cat.id ||
            (!filters.category && cat.id === "all");
          return (
            <label
              key={cat.id}
              className="flex items-center justify-between py-1 px-1.5 -mx-1.5 rounded-sm text-xs cursor-pointer hover:bg-parchment/70 transition-colors"
            >
              <span
                className={
                  isSelected
                    ? "font-medium text-charcoal"
                    : "font-normal text-stone-muted hover:text-charcoal"
                }
              >
                {cat.label}
              </span>
              <input
                type="radio"
                name="categoryFilter"
                checked={isSelected}
                onChange={() =>
                  onChange({ ...filters, category: cat.id, page: 1 })
                }
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-colors ${
                  isSelected
                    ? "border-charcoal bg-charcoal"
                    : "border-warm-stone-dark/70 bg-white"
                }`}
              >
                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
              </span>
            </label>
          );
        })}
      </FilterSection>

      {/* Curated Collection */}
      <FilterSection title="Curated Collection" defaultOpen={false}>
        {collections.map((col) => {
          const isSelected =
            filters.collection === col.id ||
            (!filters.collection && col.id === "all");
          return (
            <label
              key={col.id}
              className="flex items-center justify-between py-1 px-1.5 -mx-1.5 rounded-sm text-xs cursor-pointer hover:bg-parchment/70 transition-colors"
            >
              <span
                className={
                  isSelected
                    ? "font-medium text-charcoal"
                    : "font-normal text-stone-muted hover:text-charcoal"
                }
              >
                {col.label}
              </span>
              <input
                type="radio"
                name="collectionFilter"
                checked={isSelected}
                onChange={() =>
                  onChange({ ...filters, collection: col.id, page: 1 })
                }
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-colors ${
                  isSelected
                    ? "border-charcoal bg-charcoal"
                    : "border-warm-stone-dark/70 bg-white"
                }`}
              >
                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
              </span>
            </label>
          );
        })}
      </FilterSection>

      {/* Availability */}
      <FilterSection title="Availability" defaultOpen>
        <label className="flex items-center justify-between py-1 px-1.5 -mx-1.5 rounded-sm text-xs cursor-pointer hover:bg-parchment/70 transition-colors">
          <span className={filters.inStockOnly ? "font-medium text-charcoal" : "text-stone-muted"}>
            In Stock at Workshop
          </span>
          <input
            type="checkbox"
            checked={!!filters.inStockOnly}
            onChange={(e) =>
              onChange({ ...filters, inStockOnly: e.target.checked, page: 1 })
            }
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center transition-colors ${
              filters.inStockOnly
                ? "border-charcoal bg-charcoal text-white"
                : "border-warm-stone-dark/70 bg-white"
            }`}
          >
            {filters.inStockOnly && <Check className="h-2.5 w-2.5 stroke-[2.5]" />}
          </span>
        </label>

        <label className="flex items-center justify-between py-1 px-1.5 -mx-1.5 rounded-sm text-xs cursor-pointer hover:bg-parchment/70 transition-colors">
          <span className={filters.readyToShipOnly ? "font-medium text-charcoal" : "text-stone-muted"}>
            Ready to Ship (&lt; 1 Week)
          </span>
          <input
            type="checkbox"
            checked={!!filters.readyToShipOnly}
            onChange={(e) =>
              onChange({ ...filters, readyToShipOnly: e.target.checked, page: 1 })
            }
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center transition-colors ${
              filters.readyToShipOnly
                ? "border-charcoal bg-charcoal text-white"
                : "border-warm-stone-dark/70 bg-white"
            }`}
          >
            {filters.readyToShipOnly && <Check className="h-2.5 w-2.5 stroke-[2.5]" />}
          </span>
        </label>
      </FilterSection>

      {/* Price Range */}
      <FilterSection title="Price Range" defaultOpen>
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <div>
            <label htmlFor="filter-min-price" className="text-[10px] text-stone-muted block uppercase mb-1">
              Min ($)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              placeholder="0"
              value={filters.minPrice ?? ""}
              onChange={(e) =>
                onChange({
                  ...filters,
                  minPrice: e.target.value ? Number(e.target.value) : undefined,
                  page: 1,
                })
              }
              className="w-full h-8 px-2 border border-border rounded-sm text-xs text-charcoal bg-white focus:border-charcoal focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className="text-[10px] text-stone-muted block uppercase mb-1">
              Max ($)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min={0}
              placeholder="10000"
              value={filters.maxPrice ?? ""}
              onChange={(e) =>
                onChange({
                  ...filters,
                  maxPrice: e.target.value ? Number(e.target.value) : undefined,
                  page: 1,
                })
              }
              className="w-full h-8 px-2 border border-border rounded-sm text-xs text-charcoal bg-white focus:border-charcoal focus:outline-none"
            />
          </div>
        </div>
      </FilterSection>
    </aside>
  );
}
