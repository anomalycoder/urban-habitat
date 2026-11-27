import { useState, useEffect, useMemo } from "react";
import { Product, ProductFilters } from "@/types";
import { api } from "@/services/api";
import { ProductCard } from "./ProductCard";
import { FilterSidebar } from "./FilterSidebar";
import { SortDropdown } from "./SortDropdown";
import { QuickViewModal } from "./QuickViewModal";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SlidersHorizontal, LayoutGrid, List, X } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { buildShopUrl } from "@/App";

interface ShopPageProps {
  initialFilters?: ProductFilters;
  onNavigateHome: () => void;
  onNavigateProduct: (product: Product) => void;
}

const ITEMS_PER_PAGE = 12;

export function ShopPage({
  initialFilters = {},
  onNavigateHome,
  onNavigateProduct,
}: ShopPageProps) {
  const [filters, setFilters] = useState<ProductFilters>(initialFilters);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Sync initial filters when passed from navigation / popstate
  useEffect(() => {
    setFilters({ ...initialFilters, page: initialFilters.page || 1 });
  }, [initialFilters]);

  // Synchronize URL query parameters cleanly without polluting history stack on every toggle
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.pathname.startsWith("/shop")) {
      const nextUrl = buildShopUrl(filters);
      if (window.location.pathname + window.location.search !== nextUrl) {
        window.history.replaceState(null, "", nextUrl);
      }
    }
  }, [filters]);

  // Fetch products on filter or page changes
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    api
      .getProducts({
        ...filters,
        page: filters.page || 1,
        limit: ITEMS_PER_PAGE,
      })
      .then((res) => {
        if (isMounted) {
          setProducts(res.items);
          setTotalResults(res.total);
          setTotalPages(res.totalPages || 1);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [filters]);

  const handleResetFilters = () => {
    setFilters({
      roomCategory: "all",
      category: "all",
      collection: "all",
      searchQuery: "",
      minPrice: undefined,
      maxPrice: undefined,
      inStockOnly: false,
      readyToShipOnly: false,
      sortBy: "featured",
      page: 1,
    });
  };

  const getPageTitle = () => {
    if (filters.searchQuery) {
      return `Results for "${filters.searchQuery}"`;
    }
    if (filters.roomCategory && filters.roomCategory !== "all") {
      return `${filters.roomCategory.charAt(0).toUpperCase() + filters.roomCategory.slice(1)} Furniture`;
    }
    if (filters.category && filters.category !== "all") {
      return `${filters.category.charAt(0).toUpperCase() + filters.category.slice(1)}`;
    }
    if (filters.collection && filters.collection !== "all") {
      return filters.collection;
    }
    return "All Architectural Pieces";
  };

  // Build removable active filter chips, omitting the route's own default category/room if unchanged
  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];

    if (filters.searchQuery) {
      chips.push({
        key: "search",
        label: `Search: "${filters.searchQuery}"`,
        onRemove: () => setFilters((f) => ({ ...f, searchQuery: "", page: 1 })),
      });
    }

    const isRouteDefaultRoom =
      initialFilters.roomCategory &&
      initialFilters.roomCategory !== "all" &&
      filters.roomCategory === initialFilters.roomCategory &&
      (!filters.category || filters.category === "all");

    if (filters.roomCategory && filters.roomCategory !== "all" && !isRouteDefaultRoom) {
      const label = filters.roomCategory.charAt(0).toUpperCase() + filters.roomCategory.slice(1);
      chips.push({
        key: "room",
        label,
        onRemove: () => setFilters((f) => ({ ...f, roomCategory: "all", page: 1 })),
      });
    }

    const isRouteDefaultCategory =
      initialFilters.category &&
      initialFilters.category !== "all" &&
      filters.category === initialFilters.category &&
      (!filters.roomCategory || filters.roomCategory === "all");

    if (filters.category && filters.category !== "all" && !isRouteDefaultCategory) {
      const label = filters.category.charAt(0).toUpperCase() + filters.category.slice(1);
      chips.push({
        key: "category",
        label,
        onRemove: () => setFilters((f) => ({ ...f, category: "all", page: 1 })),
      });
    }

    const isRouteDefaultCollection =
      initialFilters.collection &&
      initialFilters.collection !== "all" &&
      filters.collection === initialFilters.collection;

    if (filters.collection && filters.collection !== "all" && !isRouteDefaultCollection) {
      chips.push({
        key: "collection",
        label: filters.collection,
        onRemove: () => setFilters((f) => ({ ...f, collection: "all", page: 1 })),
      });
    }

    if (filters.inStockOnly) {
      chips.push({
        key: "inStock",
        label: "In Stock",
        onRemove: () => setFilters((f) => ({ ...f, inStockOnly: false, page: 1 })),
      });
    }

    if (filters.readyToShipOnly) {
      chips.push({
        key: "readyToShip",
        label: "Ready to Ship",
        onRemove: () => setFilters((f) => ({ ...f, readyToShipOnly: false, page: 1 })),
      });
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceLabel =
        filters.minPrice !== undefined && filters.maxPrice !== undefined
          ? `$${filters.minPrice.toLocaleString()}–$${filters.maxPrice.toLocaleString()}`
          : filters.minPrice !== undefined
          ? `Over $${filters.minPrice.toLocaleString()}`
          : `Under $${filters.maxPrice!.toLocaleString()}`;
      chips.push({
        key: "price",
        label: priceLabel,
        onRemove: () =>
          setFilters((f) => ({ ...f, minPrice: undefined, maxPrice: undefined, page: 1 })),
      });
    }

    return chips;
  }, [filters, initialFilters]);

  const currentPage = filters.page || 1;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-5">
      {/* Compact Breadcrumb */}
      <Breadcrumbs
        items={[
          { label: "Home", onClick: onNavigateHome },
          { label: "Catalogue", onClick: handleResetFilters },
          { label: getPageTitle(), active: true },
        ]}
      />

      {/* Compact Editorial Catalogue Header */}
      <div className="border-b border-border pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-muted block">
            Catalogue Archive
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl text-charcoal font-normal mt-0.5">
            {getPageTitle()}
          </h1>
          <p className="text-xs font-body text-stone-muted mt-1 max-w-xl">
            Solid timber, stone, and natural upholstery crafted by independent workshops.
          </p>
        </div>

        <span className="text-xs text-stone-muted font-medium shrink-0">
          {isLoading
            ? "Updating archive…"
            : `${totalResults} ${totalResults === 1 ? "piece" : "pieces"}`}
        </span>
      </div>

      {/* Filter / Sort Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
        <div className="flex items-center gap-2.5">
          {/* Mobile Filter Drawer Trigger */}
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 h-9 px-3.5 border border-border bg-white rounded-sm text-xs font-medium text-charcoal hover:border-charcoal transition-colors"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
            {activeChips.length > 0 && (
              <span className="px-1.5 py-0.5 bg-parchment text-[10px] font-semibold rounded-sm">
                {activeChips.length}
              </span>
            )}
          </button>

          {/* Compact Active Filter Chips */}
          {activeChips.length > 0 && (
            <div className="hidden sm:flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-stone-muted mr-1">Active filters:</span>
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={`Remove ${chip.label} filter`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-parchment/80 hover:bg-parchment border border-border text-xs text-charcoal rounded-sm transition-colors"
                >
                  <span>{chip.label}</span>
                  <X className="h-3 w-3 text-stone-muted" />
                </button>
              ))}
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-terracotta-dark hover:underline underline-offset-4 ml-1.5 font-medium"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Right Controls: Grid/List Toggle + Sort */}
        <div className="flex items-center gap-3 ml-auto">
          <div
            role="group"
            aria-label="View layout"
            className="flex items-center border border-border rounded-sm bg-white p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              className={`p-1.5 rounded-sm transition-colors ${
                viewMode === "grid"
                  ? "bg-charcoal text-white"
                  : "text-stone-muted hover:text-charcoal"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              className={`p-1.5 rounded-sm transition-colors ${
                viewMode === "list"
                  ? "bg-charcoal text-white"
                  : "text-stone-muted hover:text-charcoal"
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>

          <SortDropdown
            value={filters.sortBy}
            onChange={(sortBy) => setFilters((f) => ({ ...f, sortBy, page: 1 }))}
          />
        </div>
      </div>

      {/* Mobile Active Filter Chips Row */}
      {activeChips.length > 0 && (
        <div className="flex sm:hidden flex-wrap items-center gap-1.5">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              aria-label={`Remove ${chip.label} filter`}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-parchment/80 border border-border text-xs text-charcoal rounded-sm"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3 text-stone-muted" />
            </button>
          ))}
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs text-terracotta-dark hover:underline underline-offset-4 ml-1 font-medium"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Content: Compact 260px Sidebar + Full-Width Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-7 xl:gap-10 items-start">
        <div className="hidden lg:block sticky top-24 bg-white p-4 border border-border rounded-sm">
          <FilterSidebar
            filters={filters}
            onChange={setFilters}
            onReset={handleResetFilters}
            totalResults={totalResults}
          />
        </div>

        <div className="min-w-0 space-y-8">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="No pieces match your filters"
              description="Try adjusting your price range or selected materials to view other curated works from our workshops."
              actionLabel="Reset All Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <>
              <div
                data-testid="catalogue-grid"
                className={
                  viewMode === "list"
                    ? "grid grid-cols-1 gap-4"
                    : "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6"
                }
              >
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    layout={viewMode}
                    onSelect={onNavigateProduct}
                    onQuickView={(p) => setQuickViewProduct(p)}
                  />
                ))}
              </div>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => {
                  setFilters((f) => ({ ...f, page }));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <Drawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        position="left"
        title="Refine Collection"
      >
        <FilterSidebar
          filters={filters}
          onChange={setFilters}
          onReset={handleResetFilters}
          totalResults={totalResults}
        />
      </Drawer>

      {/* Global Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onViewFullDetails={(p) => {
          setQuickViewProduct(null);
          onNavigateProduct(p);
        }}
      />
    </div>
  );
}
