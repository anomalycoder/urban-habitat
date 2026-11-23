import { useState, useEffect } from "react";
import { ArrowRight, Star, Shield, Award, Truck, Sparkles } from "lucide-react";
import { Product, RoomCategory, FurnitureCategory } from "@/types";
import { api } from "@/services/api";
import { ProductCard } from "@/features/catalog/ProductCard";
import { QuickViewModal } from "@/features/catalog/QuickViewModal";
import { Button } from "@/components/ui/Button";

interface HomePageProps {
  onNavigateCatalog: (params?: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => void;
  onNavigateProduct: (product: Product) => void;
}

export function HomePage({ onNavigateCatalog, onNavigateProduct }: HomePageProps) {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    let isMounted = true;
    api.getProducts().then((res) => {
      if (isMounted) setFeaturedProducts(res.items);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const newArrivals = featuredProducts.slice(0, 4);
  const bestSellers = featuredProducts.slice(2, 6);

  return (
    <div className="space-y-24 sm:space-y-32 pb-24">
      {/* 1. HERO SECTION (EDITORIAL ARCHITECTURAL SILHOUETTE) */}
      <section className="relative min-h-[85vh] sm:min-h-[90vh] bg-charcoal text-parchment flex items-center overflow-hidden">
        {/* Background Architectural Photography */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=85"
            alt="Minimalist luxury living room with sculptural bouclé sectional and white oak joinery"
            className="w-full h-full object-cover opacity-45 scale-105 transition-transform duration-1000 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent" />
        </div>

        {/* Content Container */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-20 sm:py-28 w-full">
          <div className="max-w-2xl space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-sm border border-white/20 text-xs tracking-widest uppercase text-parchment font-medium">
              <Sparkles className="h-3.5 w-3.5 text-terracotta" />
              <span>The 2026 Architectural Living Monograph</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-normal leading-[1.08] tracking-tight text-white">
              Sculptural Forms, Honed Materials, Generational Craft.
            </h1>

            <p className="text-sm sm:text-base text-stone-300 font-normal leading-relaxed max-w-xl">
              FurniView bridges Scandinavian tactile serenity with Swiss typographic precision. Hand-shaped solid timbers, unyielding Italian stone, and duck-down layered bouclé curated for contemplative living.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
              <Button
                variant="terracotta"
                size="lg"
                className="flex items-center justify-center gap-2 group"
                onClick={() => onNavigateCatalog({ room: "living" })}
              >
                <span>Explore Curated Living</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="text-white border-white/30 hover:bg-white hover:text-charcoal hover:border-white"
                onClick={() => onNavigateCatalog({ collection: "The Nordic Edit" })}
              >
                Order Material Swatches
              </Button>
            </div>

            {/* Micro Credential Badges */}
            <div className="grid grid-cols-3 gap-4 pt-8 border-t border-white/20 text-xs text-stone-400">
              <div>
                <strong className="text-white block text-sm font-semibold">100% Solid Timber</strong>
                <span>FSC European White Oak & Ash</span>
              </div>
              <div>
                <strong className="text-white block text-sm font-semibold">White-Glove Inside</strong>
                <span>Scheduled 2-Hour Appointment</span>
              </div>
              <div>
                <strong className="text-white block text-sm font-semibold">30-Day In-Home</strong>
                <span>Generational Trial Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
              Classification
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-charcoal font-normal mt-1">
              Shop by Category
            </h2>
          </div>
          <button
            onClick={() => onNavigateCatalog()}
            className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-terracotta transition-colors flex items-center gap-1.5"
          >
            <span>View All Pieces</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { id: "sofas", label: "Sofas & Sectionals", img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80" },
            { id: "chairs", label: "Lounge Seating", img: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=400&q=80" },
            { id: "tables", label: "Dining & Slabs", img: "https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=400&q=80" },
            { id: "storage", label: "Credenzas & Storage", img: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=400&q=80" },
            { id: "beds", label: "Platform Beds", img: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=400&q=80" },
            { id: "lighting", label: "Paper & Brass Lighting", img: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80" },
          ].map((cat) => (
            <div
              key={cat.id}
              onClick={() => onNavigateCatalog({ category: cat.id as FurnitureCategory })}
              className="group cursor-pointer space-y-2.5"
            >
              <div className="aspect-[4/5] rounded-sm overflow-hidden bg-parchment border border-border">
                <img
                  src={cat.img}
                  alt={cat.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="font-serif text-sm text-charcoal font-medium group-hover:text-terracotta transition-colors text-center">
                {cat.label}
              </h3>
            </div>
          ))}
        </div>
      </section>

      {/* 3. EXPLORE BY ROOM (EDITORIAL SPLIT CARDS) */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 space-y-8">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
            Spatial Context
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-charcoal font-normal mt-1">
            Explore by Room
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              id: "living",
              title: "The Living Sanctuary",
              subtitle: "Curvilinear seating & natural wool rugs",
              img: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
            },
            {
              id: "dining",
              title: "Architectural Dining",
              subtitle: "Travertine monoliths & cantilever leather",
              img: "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80",
            },
            {
              id: "bedroom",
              title: "Master Bedroom Retreat",
              subtitle: "Bleached ash platforms & diffused lighting",
              img: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80",
            },
          ].map((room) => (
            <div
              key={room.id}
              onClick={() => onNavigateCatalog({ room: room.id as RoomCategory })}
              className="group relative aspect-[4/5] rounded-sm overflow-hidden bg-charcoal cursor-pointer"
            >
              <img
                src={room.img}
                alt={room.title}
                className="w-full h-full object-cover opacity-75 transition-all duration-700 group-hover:scale-105 group-hover:opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/20 to-transparent p-6 sm:p-8 flex flex-col justify-end">
                <span className="text-[10px] uppercase tracking-widest font-semibold text-terracotta">
                  Room Curation
                </span>
                <h3 className="font-serif text-2xl text-white font-normal mt-1">
                  {room.title}
                </h3>
                <p className="text-xs text-stone-300 mt-1">{room.subtitle}</p>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-parchment font-semibold uppercase tracking-wider group-hover:text-terracotta transition-colors">
                  <span>Enter Room</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
              Recent Commissions
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-charcoal font-normal mt-1">
              New Arrivals from Master Ateliers
            </h2>
          </div>
          <button
            onClick={() => onNavigateCatalog()}
            className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-terracotta transition-colors flex items-center gap-1.5"
          >
            <span>Browse New Series</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {newArrivals.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onSelect={onNavigateProduct}
              onQuickView={(p) => setQuickViewProduct(p)}
            />
          ))}
        </div>
      </section>

      {/* 5. EDITORIAL BENTO NARRATIVE (MOLO & SCANDINAVIAN INSPIRATION) */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-border p-8 sm:p-12 rounded-sm shadow-subtle">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
              Material Honesty & Cellular Geometry
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-charcoal font-normal leading-tight">
              Kinetic Paper & Monolithic Timber: The MOLO & Kyoto Synthesis.
            </h2>
            <p className="text-xs text-stone-muted leading-relaxed">
              We reject transient fast-furniture trends. Every credenza, sectional, and diffused paper pendant in the FurniView archive is crafted from zero-VOC natural materials, built with blind mortise-and-tenon joints engineered to withstand decades of tactile human touch.
            </p>
            <div className="pt-2">
              <Button
                variant="editorial"
                size="md"
                onClick={() => onNavigateCatalog({ collection: "Kyoto Minimalist" })}
              >
                Read the Craftsmanship Monograph →
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            <div className="aspect-[4/5] rounded-sm overflow-hidden bg-parchment">
              <img
                src="https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80"
                alt="Washi paper lighting detail"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/5] rounded-sm overflow-hidden bg-parchment mt-6">
              <img
                src="https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80"
                alt="Solid walnut lounge detail"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
              Enduring Favorites
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-charcoal font-normal mt-1">
              Marketplace Best Sellers
            </h2>
          </div>
          <button
            onClick={() => onNavigateCatalog()}
            className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-terracotta transition-colors flex items-center gap-1.5"
          >
            <span>View All Bestsellers</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {bestSellers.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onSelect={onNavigateProduct}
              onQuickView={(p) => setQuickViewProduct(p)}
            />
          ))}
        </div>
      </section>

      {/* 7. PROMOTIONAL LOGISTICS BANNER */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="bg-charcoal text-parchment p-8 sm:p-12 rounded-sm border border-charcoal grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-2 space-y-2">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-terracotta">
              White-Glove Freight Service
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-white font-normal">
              Complimentary Inside Placement & Assembly on Orders over $2,500.
            </h3>
            <p className="text-xs text-stone-400 max-w-lg leading-relaxed">
              Our 2-person delivery crew inspects your entry clearances, carries crated furniture to your room of choice, assembles all joinery hardware, and disposes of all protective packaging.
            </p>
          </div>
          <div className="text-left md:text-right">
            <Button
              variant="terracotta"
              size="lg"
              onClick={() => onNavigateCatalog()}
            >
              Shop Curated Collection
            </Button>
          </div>
        </div>
      </section>

      {/* 8. CLIENT IMPRESSIONS & VERIFIED REVIEWS */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 space-y-8">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
            Verified Residences
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-charcoal font-normal mt-1">
            Installed In Discerning Homes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              author: "Julian K. • San Francisco Penthouse",
              piece: "Sora Sculptural Bouclé Sectional",
              quote: "The fabric weight is unlike any standard commercial bouclé; it has real depth and textural density. White-glove delivery uncrated and leveled the piece in 15 minutes.",
              img: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80",
            },
            {
              author: "Soren M. • Oslo Modernist Villa",
              piece: "Kanso Solid Walnut Lounge Chair",
              quote: "Zero metal fasteners. You can inspect the hand-chiseled mortise-and-tenon joinery from every vantage. Grounded height is perfect for music listening.",
              img: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=600&q=80",
            },
            {
              author: "Clara D. • Manhattan Loft",
              piece: "Monolith Honed Travertine Dining Table",
              quote: "A literal geologic sculpture in our dining room. The matte honed finish doesn't show fingerprints, and the two pedestals make seating 10 effortless.",
              img: "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=600&q=80",
            },
          ].map((item, i) => (
            <div key={i} className="bg-white border border-border p-6 rounded-sm space-y-4 shadow-subtle flex flex-col justify-between">
              <div className="aspect-[16/10] rounded-sm overflow-hidden bg-parchment">
                <img src={item.img} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="space-y-2">
                <div className="flex text-amber-500">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-amber-500" />
                  ))}
                </div>
                <p className="text-xs text-charcoal leading-relaxed italic font-serif">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="border-t border-border pt-3">
                <span className="font-semibold text-xs text-charcoal block">
                  {item.author}
                </span>
                <span className="text-[11px] text-stone-muted">Verified Owner • {item.piece}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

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
