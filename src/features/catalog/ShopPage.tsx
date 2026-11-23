import { useState, useEffect } from "react";
import { Product, ProductFilters, RoomCategory, FurnitureCategory } from "@/types";
import { api } from "@/services/api";
import { ProductCard } from "./ProductCard";
import { FilterSidebar } from "./FilterSidebar";
import { SortDropdown } from "./SortDropdown";
import { QuickViewModal } from "./QuickViewModal";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SlidersHorizontal, LayoutGrid, Grid3X3, Columns2, X } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";

interface ShopPageProps {
  initialFilters?: ProductFilters;
  onNavigateHome: () => void;
  onNavigateProduct: (product: Product) => void;
}

export function ShopPage({
  initialFilters = {},
  onNavigateHome,
  onNavigateProduct,
}: ShopPageProps) {
  const [filters, setFilters] = useState<ProductFilters>(initialFilters);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [viewColumns, setViewColumns] = useState<2 | 3 | 4>(3);
  const [currentPage, setCurrentPage] = useState(1);

  // Sync initial filters when passed from navigation
  useEffect(() => {
    setFilters((prev) => ({ ...prev, ...initialFilters }));
  }, [initialFilters]);

  // Fetch products on filter changes
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    api.getProducts(filters).then((res) => {
      if (isMounted) {
        setProducts(res.items);
        setTotalResults(res.total);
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
      sortBy: "featured",
    });
  };

  const getPageTitle = () => {
    if (filters.roomCategory && filters.roomCategory !== "all") {
      return `${filters.roomCategory.charAt(0).toUpperCase() + filters.roomCategory.slice(1)} Living`;
    }
    if (filters.category && filters.category !== "all") {
      return `${filters.category.charAt(0).toUpperCase() + filters.category.slice(1)}`;
    }
    if (filters.collection && filters.collection !== "all") {
      return filters.collection;
    }
    return "Complete Architectural Collection";
  };

  const gridClass = {
    2: "grid-cols-1 sm:grid-cols-2 gap-8",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6",
  }[viewColumns];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: "Home", onClick: onNavigateHome },
          { label: "Catalog", onClick: handleResetFilters },
          { label: getPageTitle(), active: true },
        ]}
      />

      {/* Catalog Title & Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
            Catalog Archive
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-charcoal font-normal mt-1">
            {getPageTitle()}
          </h1>
          <p className="text-xs text-stone-muted mt-1 max-w-xl">
            Sourced directly from independent Scandinavian workshops and master craftsmen.
          </p>
        </div>

        {/* Controls: Filter trigger (mobile), Column layout, Sort */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Mobile Filter Button */}
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 h-9 px-3.5 border border-border bg-white rounded-sm text-xs font-semibold uppercase tracking-wider text-charcoal hover:border-charcoal"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters {totalResults > 0 ? `(${totalResults})` : ""}
          </button>

          {/* Column View Mode (Desktop) */}
          <div className="hidden lg:flex items-center border border-border rounded-sm bg-white p-0.5">
            <button
              onClick={() => setViewColumns(2)}
              aria-label="2 columns"
              className={`p-1.5 rounded-sm ${viewColumns === 2 ? "bg-charcoal text-white" : "text-stone-muted hover:text-charcoal"}`}
            >
              <Columns2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewColumns(3)}
              aria-label="3 columns"
              className={`p-1.5 rounded-sm ${viewColumns === 3 ? "bg-charcoal text-white" : "text-stone-muted hover:text-charcoal"}`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewColumns(4)}
              aria-label="4 columns"
              className={`p-1.5 rounded-sm ${viewColumns === 4 ? "bg-charcoal text-white" : "text-stone-muted hover:text-charcoal"}`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Sort Dropdown */}
          <SortDropdown
            value={filters.sortBy}
            onChange={(sortBy) => setFilters({ ...filters, sortBy })}
          />
        </div>
      </div>

      {/* Active Filter Pills */}
      {((filters.roomCategory && filters.roomCategory !== "all") ||
        (filters.category && filters.category !== "all") ||
        (filters.collection && filters.collection !== "all") ||
        filters.inStockOnly ||
        filters.readyToShipOnly) && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-muted">
            Active:
          </span>
          {filters.roomCategory && filters.roomCategory !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-border text-xs rounded-sm">
              Room: {filters.roomCategory}
              <button
                onClick={() => setFilters({ ...filters, roomCategory: "all" })}
                className="hover:text-terracotta"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filters.category && filters.category !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-border text-xs rounded-sm">
              Category: {filters.category}
              <button
                onClick={() => setFilters({ ...filters, category: "all" })}
                className="hover:text-terracotta"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filters.collection && filters.collection !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-border text-xs rounded-sm">
              Collection: {filters.collection}
              <button
                onClick={() => setFilters({ ...filters, collection: "all" })}
                className="hover:text-terracotta"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filters.inStockOnly && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-border text-xs rounded-sm">
              In Stock
              <button
                onClick={() => setFilters({ ...filters, inStockOnly: false })}
                className="hover:text-terracotta"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filters.readyToShipOnly && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-border text-xs rounded-sm">
              Ready to Ship
              <button
                onClick={() => setFilters({ ...filters, readyToShipOnly: false })}
                className="hover:text-terracotta"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          <button
            onClick={handleResetFilters}
            className="text-xs text-terracotta hover:underline underline-offset-4 ml-2 font-medium"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Layout: Sidebar (desktop) + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar (3 cols) */}
        <div className="hidden lg:block lg:col-span-3 sticky top-28">
          <div className="bg-white p-6 border border-border rounded-sm shadow-subtle">
            <FilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              totalResults={totalResults}
            />
          </div>
        </div>

        {/* Product Grid Area (9 cols) */}
        <div className="lg:col-span-9 space-y-8">
          {isLoading ? (
            <div className={`grid ${gridClass}`}>
              {Array.from({ length: 6 }).map((_, i) => (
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
              <div className={`grid ${gridClass}`}>
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={onNavigateProduct}
                    onQuickView={(p) => setQuickViewProduct(p)}
                  />
                ))}
              </div>

              <Pagination
                currentPage={currentPage}
                totalPages={1}
                onPageChange={setCurrentPage}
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
          onChange={(newF) => {
            setFilters(newF);
          }}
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
