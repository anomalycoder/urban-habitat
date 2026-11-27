import { useState, useEffect } from "react";
import { ArrowRight, Star } from "lucide-react";
import { Product, Review, RoomCategory, FurnitureCategory } from "@/types";
import { api } from "@/services/api";
import { ProductCard } from "@/features/catalog/ProductCard";
import { QuickViewModal } from "@/features/catalog/QuickViewModal";
import { Button } from "@/components/ui/Button";
import { HeroSculptural } from "./HeroSculptural";

interface HomePageProps {
  onNavigateCatalog: (params?: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => void;
  onNavigateProduct: (product: Product) => void;
}

const CATEGORIES: { id: FurnitureCategory; label: string; img: string }[] = [
  { id: "sofas", label: "Sofas & Sectionals", img: "/product-sofa-1.jpg" },
  { id: "chairs", label: "Lounge Seating", img: "/product-chair-1.jpg" },
  { id: "tables", label: "Dining & Slabs", img: "/product-table-1.jpg" },
  { id: "storage", label: "Credenzas & Storage", img: "/product-credenza-1.jpg" },
  { id: "beds", label: "Platform Beds", img: "/hero-cane-bed.jpg" },
  {
    id: "lighting",
    label: "Lighting",
    img: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80",
  },
];

const ROOMS: {
  id: RoomCategory;
  title: string;
  subtitle: string;
  img: string;
}[] = [
  {
    id: "living",
    title: "The Living Sanctuary",
    subtitle: "Curvilinear seating & natural wool rugs",
    img: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "dining",
    title: "Architectural Dining",
    subtitle: "Travertine monoliths & sculpted seating",
    img: "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "bedroom",
    title: "Master Bedroom Retreat",
    subtitle: "Bleached ash platforms & warm ambient light",
    img: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
  },
];

const SEEDED_DEMO_REVIEW_IDS = new Set(["rev-1", "rev-2", "rev-3", "rev-4"]);

export function HomePage({ onNavigateCatalog, onNavigateProduct }: HomePageProps) {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [featuredReviews, setFeaturedReviews] = useState<Review[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    let isMounted = true;
    api.getProducts().then(async (res) => {
      if (!isMounted) return;
      setFeaturedProducts(res.items);

      // Load real review records for featured products from API/store
      const targetProducts = res.items.slice(0, 4);
      const reviewGroups = await Promise.all(
        targetProducts.map((p) => api.getProductReviews(p.id))
      );
      if (!isMounted) return;

      const flattened = reviewGroups.flat();
      // In production, only render genuine non-demo reviews; in dev, allow clearly labeled demo samples if needed
      const displayable = import.meta.env.DEV
        ? flattened
        : flattened.filter((r) => !SEEDED_DEMO_REVIEW_IDS.has(r.id));

      setFeaturedReviews(displayable.slice(0, 3));
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const newArrivals = featuredProducts.slice(0, 4);
  const bestSellers =
    featuredProducts.length >= 8
      ? featuredProducts.slice(4, 8)
      : featuredProducts.slice(2, 6);

  return (
    <div className="space-y-16 sm:space-y-20 lg:space-y-28 pb-16 sm:pb-24">
      {/* 1. HERO SECTION */}
      <HeroSculptural onNavigateCatalog={onNavigateCatalog} />

      {/* 2. SHOP BY CATEGORY */}
      <section aria-labelledby="heading-categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-border pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
              Classification
            </span>
            <h2
              id="heading-categories"
              className="font-serif text-2xl sm:text-3xl lg:text-[2.125rem] text-charcoal font-normal leading-tight mt-1"
            >
              Shop by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateCatalog()}
            className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-terracotta transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto py-1"
          >
            <span>View All Pieces</span>
            <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
          </button>
        </div>

        {/* Horizontal scroll track on mobile, 3x2 / 6-col grid on tablet/desktop */}
        <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 md:grid md:grid-cols-3 lg:grid-cols-6 lg:gap-5 md:overflow-visible no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() => onNavigateCatalog({ category: cat.id })}
              className="group cursor-pointer space-y-2.5 text-center w-[44%] sm:w-[30%] md:w-auto shrink-0 snap-start block"
            >
              <div className="aspect-[4/5] w-full rounded-sm overflow-hidden bg-parchment border border-border/80">
                <img
                  src={cat.img}
                  alt={cat.label}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </div>
              <h3 className="font-sans text-xs sm:text-sm text-charcoal font-medium group-hover:text-terracotta transition-colors text-center leading-snug">
                {cat.label}
              </h3>
            </button>
          ))}
        </div>
      </section>

      {/* 3. EXPLORE BY ROOM */}
      <section aria-labelledby="heading-rooms" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="border-b border-border pb-4">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
            Spatial Curation
          </span>
          <h2
            id="heading-rooms"
            className="font-serif text-2xl sm:text-3xl lg:text-[2.125rem] text-charcoal font-normal leading-tight mt-1"
          >
            Explore by Room
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {ROOMS.map((room) => (
            <button
              type="button"
              key={room.id}
              onClick={() => onNavigateCatalog({ room: room.id })}
              className="group relative aspect-[5/4] md:aspect-[4/5] w-full rounded-sm overflow-hidden bg-charcoal cursor-pointer text-left block border border-border/40"
            >
              <img
                src={room.img}
                alt={room.title}
                loading="lazy"
                className="w-full h-full object-cover object-center opacity-85 transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent p-6 sm:p-7 flex flex-col justify-end">
                <h3 className="font-sans text-lg sm:text-xl text-white font-medium tracking-wide truncate">
                  {room.title}
                </h3>
                <p className="text-xs text-stone-200 mt-1 truncate font-body">
                  {room.subtitle}
                </p>
                <div className="mt-3.5 inline-flex items-center gap-1.5 text-[11px] text-parchment font-semibold uppercase tracking-wider group-hover:text-terracotta-light transition-colors">
                  <span>Enter Room</span>
                  <ArrowRight className="h-3.5 w-3.5 stroke-[1.5] transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. NEW ARRIVALS */}
      <section aria-labelledby="heading-arrivals" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-border pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
              Recent Commissions
            </span>
            <h2
              id="heading-arrivals"
              className="font-serif text-2xl sm:text-3xl lg:text-[2.125rem] text-charcoal font-normal leading-tight mt-1"
            >
              New Arrivals from Master Ateliers
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateCatalog()}
            className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-terracotta transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto py-1"
          >
            <span>Browse New Series</span>
            <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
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

      {/* 5. EDITORIAL CRAFTSMANSHIP SECTION */}
      <section aria-labelledby="heading-craftsmanship" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-parchment border border-border p-6 sm:p-10 lg:p-12 rounded-sm">
          <div className="lg:col-span-5 space-y-4 sm:space-y-5">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-terracotta-dark block">
              Material Honesty &amp; Cellular Geometry
            </span>
            <h2
              id="heading-craftsmanship"
              className="font-serif text-2xl sm:text-3xl lg:text-[2.125rem] text-charcoal font-normal leading-[1.2]"
            >
              Sculptural Light &amp; Monolithic Timber Craft
            </h2>
            <p className="text-xs sm:text-sm font-body text-stone-muted leading-relaxed">
              We reject transient fast-furniture trends. Every credenza, sectional, and diffused luminaire in the FurniView archive is crafted from zero-VOC natural materials, built with blind mortise-and-tenon joints engineered for decades of daily living.
            </p>
            <div className="pt-2">
              <Button
                variant="editorial"
                size="md"
                onClick={() => onNavigateCatalog({ collection: "Kyoto Minimalist" })}
              >
                Explore the Craftsmanship Edit
                <ArrowRight className="h-3.5 w-3.5 ml-2 stroke-[1.5]" />
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-4 sm:gap-5 items-start">
            <figure className="space-y-2">
              <div className="aspect-[4/5] rounded-sm overflow-hidden bg-white border border-border">
                <img
                  src="https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80"
                  alt="Minimalist matte directional luminaire silhouette"
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <figcaption className="text-[11px] text-stone-muted font-body">
                Architectural lighting &amp; diffused surfaces
              </figcaption>
            </figure>

            <figure className="space-y-2 mt-6 sm:mt-8">
              <div className="aspect-[4/5] rounded-sm overflow-hidden bg-white border border-border">
                <img
                  src="/product-table-2.jpg"
                  alt="Solid white oak table leg and monolithic timber joinery detail"
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <figcaption className="text-[11px] text-stone-muted font-body">
                Solid white oak mortise-and-tenon joinery
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 6. BEST SELLERS */}
      <section aria-labelledby="heading-bestsellers" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-border pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
              Enduring Favorites
            </span>
            <h2
              id="heading-bestsellers"
              className="font-serif text-2xl sm:text-3xl lg:text-[2.125rem] text-charcoal font-normal leading-tight mt-1"
            >
              Marketplace Best Sellers
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateCatalog()}
            className="text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-terracotta transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto py-1"
          >
            <span>View All Bestsellers</span>
            <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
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

      {/* 7. DELIVERY AND SERVICE BANNER */}
      <section aria-label="White-glove freight service" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-charcoal text-parchment p-7 sm:p-10 rounded-sm border border-charcoal grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-2">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-terracotta-light block">
              White-Glove Freight Service
            </span>
            <h2 className="font-serif text-xl sm:text-2xl lg:text-3xl text-white font-normal leading-snug max-w-xl">
              Complimentary Room of Choice Placement on Orders over $2,500
            </h2>
            <p className="text-xs sm:text-sm font-body text-stone-300 max-w-lg leading-relaxed">
              Our freight team inspects entry clearances, delivers your crated piece to your room of choice, and provides scheduled delivery windows across residential addresses.
            </p>
          </div>
          <div className="md:col-span-4 flex md:justify-end">
            <Button
              variant="terracotta"
              size="md"
              onClick={() => onNavigateCatalog()}
            >
              Shop Curated Collection
            </Button>
          </div>
        </div>
      </section>

      {/* 8. CLIENT REVIEWS & PRODUCT PERSPECTIVES (Real Application Data / Dev Demo Labeled) */}
      {featuredReviews.length > 0 && (
        <section aria-labelledby="heading-reviews" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-border pb-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-muted block">
                Client Perspectives
              </span>
              <h2
                id="heading-reviews"
                className="font-serif text-2xl sm:text-3xl lg:text-[2.125rem] text-charcoal font-normal leading-tight mt-1"
              >
                Notes on Materiality &amp; Craft
              </h2>
            </div>
            {import.meta.env.DEV &&
              featuredReviews.some((r) => SEEDED_DEMO_REVIEW_IDS.has(r.id)) && (
                <span className="text-[11px] text-stone-muted font-body">
                  Includes sample demonstration reviews in development
                </span>
              )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
            {featuredReviews.map((review) => {
              const linkedProduct = featuredProducts.find(
                (p) => p.id === review.productId
              );
              const cardImg =
                review.roomPhotoUrl ||
                linkedProduct?.variants[0]?.images.hero ||
                "/product-sofa-1.jpg";
              const isDemoSample = SEEDED_DEMO_REVIEW_IDS.has(review.id);

              return (
                <article
                  key={review.id}
                  onClick={() => {
                    if (linkedProduct) onNavigateProduct(linkedProduct);
                  }}
                  className={`bg-parchment border border-border p-5 sm:p-6 rounded-sm flex flex-col justify-between space-y-4 ${
                    linkedProduct ? "cursor-pointer hover:border-warm-stone-dark transition-colors" : ""
                  }`}
                >
                  <div className="space-y-4">
                    <div className="aspect-[16/10] rounded-sm overflow-hidden bg-white border border-border/60">
                      <img
                        src={cardImg}
                        alt={review.productTitle}
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          if (target.src !== "/product-sofa-1.jpg") {
                            target.src = "/product-sofa-1.jpg";
                          }
                        }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="flex items-center gap-0.5 text-amber-600"
                        aria-label={`Rated ${review.rating} out of 5`}
                      >
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-3.5 w-3.5 ${
                              idx < review.rating
                                ? "fill-amber-500 text-amber-500"
                                : "text-stone-300"
                            }`}
                          />
                        ))}
                      </div>
                      {isDemoSample && import.meta.env.DEV && (
                        <span className="text-[10px] uppercase tracking-wider text-stone-muted">
                          Demo Sample
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-[13px] font-body text-charcoal leading-relaxed">
                      &ldquo;{review.content}&rdquo;
                    </p>
                  </div>

                  <div className="border-t border-border pt-3 space-y-0.5">
                    <span className="font-medium text-xs text-charcoal block">
                      {review.authorName}
                    </span>
                    <span className="text-[11px] text-stone-muted block truncate">
                      {review.productTitle}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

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
