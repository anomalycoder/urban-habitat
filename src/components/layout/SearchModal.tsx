import { useState, useEffect } from "react";
import { Search, X, ArrowRight } from "lucide-react";
import { api } from "@/services/api";
import { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function SearchModal({ isOpen, onClose, onSelectProduct }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const res = await api.getProducts({ searchQuery: query });
      setResults(res.items.slice(0, 6));
      setIsSearching(false);
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-20">
      <div
        className="fixed inset-0 bg-charcoal/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative max-w-2xl mx-auto bg-white rounded-sm shadow-dropdown border border-border overflow-hidden z-10">
        {/* Input Bar */}
        <div className="p-4 border-b border-border flex items-center gap-3">
          <Search className="h-5 w-5 text-stone-muted shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by piece, wood species, room or designer (e.g. Bouclé, Travertine, Walnut)..."
            className="w-full text-sm text-charcoal placeholder:text-stone-muted focus:outline-none bg-transparent"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="p-1 text-stone-muted hover:text-charcoal"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs uppercase tracking-wider text-stone-muted hover:text-charcoal px-2 py-1"
          >
            Esc
          </button>
        </div>

        {/* Results List */}
        <div className="p-4 max-h-96 overflow-y-auto">
          {isSearching && (
            <div className="py-8 text-center text-xs text-stone-muted">
              Searching atelier archives...
            </div>
          )}

          {!isSearching && query && results.length === 0 && (
            <div className="py-8 text-center">
              <p className="text-sm font-serif text-charcoal">No furniture pieces found</p>
              <p className="text-xs text-stone-muted mt-1">
                Try searching for &quot;Sofa&quot;, &quot;Travertine&quot;, &quot;Walnut&quot;, or &quot;Kyoto&quot;.
              </p>
            </div>
          )}

          {!query && (
            <div className="py-4 space-y-3">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-stone-muted block">
                Popular Searches
              </span>
              <div className="flex flex-wrap gap-2">
                {[
                  "Bouclé Sectional",
                  "Solid White Oak",
                  "Travertine Table",
                  "Kyoto Lounge",
                  "Paper Lighting",
                ].map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="px-3 py-1 bg-light-grey hover:bg-warm-stone/40 text-xs text-charcoal rounded-sm transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-stone-muted block mb-3">
                Matching Pieces ({results.length})
              </span>
              {results.map((product) => (
                <div
                  key={product.id}
                  onClick={() => {
                    onSelectProduct(product);
                    onClose();
                  }}
                  className="flex items-center gap-4 p-2.5 hover:bg-parchment rounded-sm cursor-pointer transition-colors group"
                >
                  <img
                    src={product.variants[0]?.images.hero || ""}
                    alt={product.title}
                    className="w-14 h-14 object-cover rounded-sm bg-warm-stone/20 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-charcoal group-hover:text-terracotta transition-colors truncate">
                      {product.title}
                    </h4>
                    <p className="text-xs text-stone-muted">
                      {product.sellerName} • {product.materials.primaryMaterial}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-sm font-medium text-charcoal">
                      {formatCurrency(product.basePrice)}
                    </span>
                    <ArrowRight className="h-4 w-4 text-stone-muted group-hover:text-terracotta ml-auto mt-1 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
