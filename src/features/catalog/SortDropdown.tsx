import { ProductFilters } from "@/types";

interface SortDropdownProps {
  value: ProductFilters["sortBy"];
  onChange: (sort: ProductFilters["sortBy"]) => void;
}

export function SortDropdown({ value = "featured", onChange }: SortDropdownProps) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <label
        htmlFor="catalog-sort"
        className="text-stone-muted uppercase tracking-wider font-semibold text-[11px] whitespace-nowrap"
      >
        Sort
      </label>
      <select
        id="catalog-sort"
        value={value}
        onChange={(e) => onChange(e.target.value as ProductFilters["sortBy"])}
        className="h-9 px-3 bg-white border border-border rounded-sm text-charcoal text-xs font-medium focus:border-charcoal focus:outline-none cursor-pointer"
      >
        <option value="featured">Featured</option>
        <option value="newest">Newest</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="rating">Highest Rated</option>
      </select>
    </div>
  );
}
