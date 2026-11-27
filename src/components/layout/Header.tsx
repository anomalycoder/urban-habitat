import { useState, useEffect, useRef } from "react";
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  ChevronDown,
  User,
  X,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useAuthStore } from "@/stores/authStore";
import { MegaMenu } from "./MegaMenu";
import { SearchModal } from "./SearchModal";
import { ProfileDropdown } from "./ProfileDropdown";
import { BrandLogo, LogoPickerModal } from "./BrandLogo";
import { FurnitureCategory, RoomCategory, Product } from "@/types";
import { api } from "@/services/api";
import { formatCurrency } from "@/lib/utils";

interface HeaderProps {
  onNavigateHome: () => void;
  onNavigateCatalog: (params?: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
    searchQuery?: string;
  }) => void;
  onNavigateProduct: (product: Product) => void;
  onNavigateWishlist: () => void;
  onNavigateAccount: (
    tab?: "orders" | "wishlist" | "addresses" | "profile" | "security"
  ) => void;
  onNavigateAuth: (mode?: "login" | "register") => void;
  onNavigateSeller: () => void;
  onNavigateAdmin?: () => void;
  onOpenMobileNav: () => void;
}

export function Header({
  onNavigateHome,
  onNavigateCatalog,
  onNavigateProduct,
  onNavigateWishlist,
  onNavigateAccount,
  onNavigateAuth,
  onNavigateSeller,
  onNavigateAdmin,
  onOpenMobileNav,
}: HeaderProps) {
  const { totalCount: cartCount, openCart } = useCartStore();
  const { totalCount: wishlistCount } = useWishlistStore();
  const { currentUser, logout } = useAuthStore();

  const [activeMegaMenu, setActiveMegaMenu] = useState<string | null>(null);
  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isLogoPickerOpen, setIsLogoPickerOpen] = useState(false);
  const megaMenuTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleOpenMegaMenu = (tab: string) => {
    if (megaMenuTimerRef.current) {
      clearTimeout(megaMenuTimerRef.current);
      megaMenuTimerRef.current = null;
    }
    setActiveMegaMenu(tab);
  };

  const handleScheduleCloseMegaMenu = () => {
    if (megaMenuTimerRef.current) clearTimeout(megaMenuTimerRef.current);
    megaMenuTimerRef.current = setTimeout(() => {
      setActiveMegaMenu(null);
    }, 200);
  };

  const handleCancelCloseMegaMenu = () => {
    if (megaMenuTimerRef.current) {
      clearTimeout(megaMenuTimerRef.current);
      megaMenuTimerRef.current = null;
    }
  };

  const handleMegaTriggerKeyDown = (
    e: React.KeyboardEvent,
    tab: string,
    params: { room?: RoomCategory; collection?: string }
  ) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      handleOpenMegaMenu(tab);
    } else if (e.key === "Escape") {
      setActiveMegaMenu(null);
    } else if (e.key === "Enter" || e.key === " ") {
      if (activeMegaMenu !== tab) {
        e.preventDefault();
        handleOpenMegaMenu(tab);
      } else {
        onNavigateCatalog(params);
        setActiveMegaMenu(null);
      }
    }
  };

  // Search Bar State
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const personaContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await api.getProducts({ searchQuery: searchQuery.trim() });
        setSearchResults(res.items.slice(0, 5));
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchFocused(false);
      }
      if (
        personaContainerRef.current &&
        !personaContainerRef.current.contains(e.target as Node)
      ) {
        setIsPersonaMenuOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsPersonaMenuOpen(false);
        setIsSearchFocused(false);
        setActiveMegaMenu(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    onNavigateCatalog({ searchQuery: searchQuery.trim() });
    setIsSearchFocused(false);
  };

  const handleNavClick = (params: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => {
    onNavigateCatalog(params);
    setActiveMegaMenu(null);
  };

  const handleSignOut = async () => {
    await logout();
    onNavigateHome();
  };

  const navLinkUnderline =
    "relative h-16 inline-flex items-center gap-1 text-charcoal hover:text-terracotta transition-colors after:absolute after:bottom-3.5 after:left-0 after:h-[1.5px] after:w-0 after:bg-charcoal hover:after:w-full after:transition-all after:duration-200";

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-border transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-5">
          {/* Left: Mobile Hamburger & Brand Logo */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenMobileNav}
              className="lg:hidden w-9 h-9 -ml-1.5 flex items-center justify-center text-charcoal hover:text-terracotta transition-colors rounded-sm"
              aria-label="Open mobile navigation"
            >
              <Menu className="h-[18px] w-[18px] stroke-[1.5]" />
            </button>

            <button
              type="button"
              onClick={onNavigateHome}
              className="text-left group flex flex-col items-start rounded-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-charcoal"
              aria-label="Urban Habitat Home"
            >
              <BrandLogo className="group-hover:opacity-85 transition-opacity" />
            </button>
          </div>

          {/* Center: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            onMouseLeave={handleScheduleCloseMegaMenu}
            className="hidden lg:flex items-center gap-6 xl:gap-7 text-[11px] font-medium tracking-[0.12em] uppercase"
          >
            <button
              type="button"
              aria-expanded={activeMegaMenu === "furniture"}
              aria-haspopup="true"
              aria-controls="mega-menu-panel"
              onMouseEnter={() => handleOpenMegaMenu("furniture")}
              onMouseLeave={handleScheduleCloseMegaMenu}
              onKeyDown={(e) => handleMegaTriggerKeyDown(e, "furniture", {})}
              onClick={() => {
                onNavigateCatalog();
                setActiveMegaMenu(null);
              }}
              className={`${navLinkUnderline} ${
                activeMegaMenu === "furniture" ? "text-terracotta after:w-full after:bg-terracotta" : ""
              }`}
            >
              <span>Furniture</span>
              <ChevronDown className="h-3 w-3 stroke-[1.75]" />
            </button>

            <button
              type="button"
              aria-expanded={activeMegaMenu === "rooms"}
              aria-haspopup="true"
              aria-controls="mega-menu-panel"
              onMouseEnter={() => handleOpenMegaMenu("rooms")}
              onMouseLeave={handleScheduleCloseMegaMenu}
              onKeyDown={(e) => handleMegaTriggerKeyDown(e, "rooms", { room: "living" })}
              onClick={() => {
                onNavigateCatalog({ room: "living" });
                setActiveMegaMenu(null);
              }}
              className={`${navLinkUnderline} ${
                activeMegaMenu === "rooms" ? "text-terracotta after:w-full after:bg-terracotta" : ""
              }`}
            >
              <span>Rooms</span>
              <ChevronDown className="h-3 w-3 stroke-[1.75]" />
            </button>

            <button
              type="button"
              aria-expanded={activeMegaMenu === "collections"}
              aria-haspopup="true"
              aria-controls="mega-menu-panel"
              onMouseEnter={() => handleOpenMegaMenu("collections")}
              onMouseLeave={handleScheduleCloseMegaMenu}
              onKeyDown={(e) =>
                handleMegaTriggerKeyDown(e, "collections", { collection: "The Nordic Edit" })
              }
              onClick={() => {
                onNavigateCatalog({ collection: "The Nordic Edit" });
                setActiveMegaMenu(null);
              }}
              className={`${navLinkUnderline} ${
                activeMegaMenu === "collections" ? "text-terracotta after:w-full after:bg-terracotta" : ""
              }`}
            >
              <span>Collections</span>
              <ChevronDown className="h-3 w-3 stroke-[1.75]" />
            </button>

            <button
              type="button"
              onMouseEnter={() => {
                handleCancelCloseMegaMenu();
                setActiveMegaMenu(null);
              }}
              onClick={() => onNavigateCatalog({ category: "decor" })}
              className={navLinkUnderline}
            >
              Decor
            </button>

            <button
              type="button"
              onMouseEnter={() => {
                handleCancelCloseMegaMenu();
                setActiveMegaMenu(null);
              }}
              onClick={() => onNavigateCatalog({ room: "outdoor" })}
              className={navLinkUnderline}
            >
              Outdoor
            </button>

            <button
              type="button"
              onMouseEnter={() => {
                handleCancelCloseMegaMenu();
                setActiveMegaMenu(null);
              }}
              onClick={() => onNavigateCatalog()}
              className="relative h-16 inline-flex items-center text-terracotta-dark hover:text-terracotta transition-colors font-semibold after:absolute after:bottom-3.5 after:left-0 after:h-[1.5px] after:w-0 after:bg-terracotta hover:after:w-full after:transition-all after:duration-200"
            >
              Deals
            </button>
          </nav>

          {/* Right: Integrated Search + Wishlist + Bag + Account */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen(true)}
              aria-label="Open search"
              title="Search catalog"
              className="md:hidden w-9 h-9 rounded-full flex items-center justify-center text-charcoal hover:text-terracotta transition-colors hover:bg-parchment/60 shrink-0"
            >
              <Search className="h-[18px] w-[18px] stroke-[1.5]" />
            </button>

            <div ref={searchContainerRef} className="relative hidden md:block mr-1">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="absolute left-3 h-4 w-4 text-stone-muted stroke-[1.5] pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  placeholder="Search pieces..."
                  className="h-9 w-44 lg:w-52 xl:w-60 focus:w-56 lg:focus:w-64 pl-9 pr-8 text-xs bg-parchment/50 hover:bg-parchment focus:bg-white border border-border hover:border-warm-stone-dark focus:border-charcoal rounded-full transition-all duration-200 focus:outline-none placeholder:text-stone-muted text-charcoal"
                  aria-label="Search catalog"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 p-0.5 text-stone-muted hover:text-charcoal"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5 stroke-[1.5]" />
                  </button>
                )}
              </form>

              {isSearchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-sm border border-border shadow-dropdown overflow-hidden z-50">
                  <div className="px-3 py-2 border-b border-border bg-parchment/60 flex items-center justify-between text-xs text-stone-muted">
                    <span className="text-[11px]">
                      {isSearching
                        ? "Searching..."
                        : `${searchResults.length} piece${searchResults.length === 1 ? "" : "s"} found`}
                    </span>
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="text-terracotta hover:underline font-medium flex items-center gap-1 text-[11px]"
                    >
                      View all <ArrowRight className="h-3 w-3 stroke-[1.5]" />
                    </button>
                  </div>

                  {searchResults.length > 0 ? (
                    <div className="divide-y divide-border/60 max-h-72 overflow-y-auto">
                      {searchResults.map((product) => {
                        const heroImg = product.variants[0]?.images.hero || "/product-sofa-1.jpg";
                        return (
                          <button
                            type="button"
                            key={product.id}
                            onClick={() => {
                              onNavigateProduct(product);
                              setIsSearchFocused(false);
                            }}
                            className="w-full text-left p-2.5 flex items-center gap-3 hover:bg-parchment/50 cursor-pointer transition-colors"
                          >
                            <img
                              src={heroImg}
                              alt={product.title}
                              className="w-10 h-10 rounded-sm object-cover bg-parchment shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-xs font-medium text-charcoal truncate font-sans">
                                {product.title}
                              </h4>
                              <p className="text-[11px] text-stone-muted truncate">
                                {product.materials.primaryMaterial}
                              </p>
                            </div>
                            <span className="text-xs font-semibold text-charcoal shrink-0">
                              {formatCurrency(product.basePrice)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    !isSearching && (
                      <div className="p-4 text-center text-xs text-stone-muted">
                        No pieces found for "{searchQuery}".
                      </div>
                    )
                  )}
                </div>
              )}
            </div>

            {/* Wishlist (Accessible without forcing sign-in) */}
            <button
              type="button"
              onClick={onNavigateWishlist}
              aria-label={`Wishlist (${wishlistCount()} items)`}
              title="Saved Pieces"
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-charcoal hover:text-terracotta transition-colors hover:bg-parchment/60 shrink-0"
            >
              <Heart className="h-[18px] w-[18px] stroke-[1.5]" />
              {wishlistCount() > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-terracotta text-white text-[10px] font-semibold flex items-center justify-center">
                  {wishlistCount()}
                </span>
              )}
            </button>

            {/* Shopping Bag */}
            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping Cart (${cartCount()} items)`}
              title="Shopping Bag"
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-charcoal hover:text-terracotta transition-colors hover:bg-parchment/60 shrink-0"
            >
              <ShoppingBag className="h-[18px] w-[18px] stroke-[1.5]" />
              {cartCount() > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-charcoal text-white text-[10px] font-semibold flex items-center justify-center">
                  {cartCount()}
                </span>
              )}
            </button>

            {/* Customer-Focused Account Menu */}
            <div ref={personaContainerRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsPersonaMenuOpen(!isPersonaMenuOpen)}
                aria-label="Account menu"
                aria-expanded={isPersonaMenuOpen}
                aria-haspopup="true"
                title={currentUser ? currentUser.fullName : "Sign In or Account"}
                className="relative w-9 h-9 rounded-full flex items-center justify-center text-charcoal hover:text-terracotta transition-colors hover:bg-parchment/60 shrink-0"
              >
                <User className="h-[18px] w-[18px] stroke-[1.5]" />
              </button>

              {isPersonaMenuOpen && (
                <ProfileDropdown
                  currentUser={currentUser}
                  onClose={() => setIsPersonaMenuOpen(false)}
                  onNavigateAccountTab={(tab) => onNavigateAccount(tab)}
                  onNavigateWishlist={onNavigateWishlist}
                  onNavigateAuth={(mode) => onNavigateAuth(mode)}
                  onNavigateSellerPortal={onNavigateSeller}
                  onNavigateAdminPortal={() => onNavigateAdmin && onNavigateAdmin()}
                  onSignOut={handleSignOut}
                />
              )}
            </div>
          </div>
        </div>

        <MegaMenu
          isOpen={!!activeMegaMenu}
          activeTab={activeMegaMenu}
          onClose={() => setActiveMegaMenu(null)}
          onMouseEnter={handleCancelCloseMegaMenu}
          onMouseLeave={handleScheduleCloseMegaMenu}
          onNavigate={handleNavClick}
        />
      </header>

      <SearchModal
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
        onSelectProduct={(product) => {
          onNavigateProduct(product);
          setIsMobileSearchOpen(false);
        }}
      />

      <LogoPickerModal
        isOpen={isLogoPickerOpen}
        onClose={() => setIsLogoPickerOpen(false)}
      />
    </>
  );
}
