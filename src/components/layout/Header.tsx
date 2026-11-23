import { useState } from "react";
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  ChevronDown,
  User,
  ShieldCheck,
  Store,
} from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useAuthStore } from "@/stores/authStore";
import { MegaMenu } from "./MegaMenu";
import { SearchModal } from "./SearchModal";
import { FurnitureCategory, RoomCategory, Product, UserRole } from "@/types";

interface HeaderProps {
  onNavigateHome: () => void;
  onNavigateCatalog: (params?: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => void;
  onNavigateProduct: (product: Product) => void;
  onNavigateAccount: () => void;
  onNavigateSeller: () => void;
  onNavigateAdmin: () => void;
  onOpenMobileNav: () => void;
}

export function Header({
  onNavigateHome,
  onNavigateCatalog,
  onNavigateProduct,
  onNavigateAccount,
  onNavigateSeller,
  onNavigateAdmin,
  onOpenMobileNav,
}: HeaderProps) {
  const { totalCount: cartCount, openCart } = useCartStore();
  const { totalCount: wishlistCount } = useWishlistStore();
  const { currentUser, activeRole, switchUserRole } = useAuthStore();

  const [activeMegaMenu, setActiveMegaMenu] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState(false);

  const handleNavClick = (params: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => {
    onNavigateCatalog(params);
    setActiveMegaMenu(null);
  };

  const handleRoleSelect = (role: UserRole) => {
    switchUserRole(role);
    setIsPersonaMenuOpen(false);
    if (role === "customer") onNavigateAccount();
    if (role === "seller") onNavigateSeller();
    if (role === "admin") onNavigateAdmin();
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-border transition-all">
        {/* Top utility announcement bar */}
        <div className="bg-charcoal text-parchment text-[11px] py-1.5 px-4 text-center tracking-widest uppercase font-medium flex items-center justify-between">
          <div className="hidden sm:block text-stone-400">
            White-Glove Inside Delivery Available Worldwide
          </div>
          <div className="mx-auto sm:mx-0">
            Complimentary Freight on Orders Over $2,500
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <span className="text-stone-400">Currency: USD ($)</span>
          </div>
        </div>

        {/* Main Nav Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Left: Mobile Hamburger & Logo */}
          <div className="flex items-center gap-4">
            <button
              onClick={onOpenMobileNav}
              className="lg:hidden p-2 text-charcoal hover:text-terracotta"
              aria-label="Open mobile navigation"
            >
              <Menu className="h-6 w-6" />
            </button>

            <button
              onClick={onNavigateHome}
              className="text-left group flex flex-col items-start"
            >
              <span className="font-serif text-2xl sm:text-3xl tracking-tight text-charcoal group-hover:text-terracotta transition-colors">
                FURNIVIEW
              </span>
              <span className="text-[9px] tracking-[0.25em] text-stone-muted uppercase -mt-1 font-sans">
                Architectural Living
              </span>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-7 text-xs font-semibold tracking-wider uppercase">
            <button
              onMouseEnter={() => setActiveMegaMenu("furniture")}
              onClick={() => onNavigateCatalog()}
              className={`py-6 text-charcoal hover:text-terracotta transition-colors flex items-center gap-1 ${
                activeMegaMenu === "furniture" ? "text-terracotta" : ""
              }`}
            >
              Furniture
              <ChevronDown className="h-3 w-3" />
            </button>

            <button
              onMouseEnter={() => setActiveMegaMenu("rooms")}
              onClick={() => onNavigateCatalog({ room: "living" })}
              className={`py-6 text-charcoal hover:text-terracotta transition-colors flex items-center gap-1 ${
                activeMegaMenu === "rooms" ? "text-terracotta" : ""
              }`}
            >
              Rooms
              <ChevronDown className="h-3 w-3" />
            </button>

            <button
              onMouseEnter={() => setActiveMegaMenu("collections")}
              onClick={() => onNavigateCatalog({ collection: "The Nordic Edit" })}
              className={`py-6 text-charcoal hover:text-terracotta transition-colors flex items-center gap-1 ${
                activeMegaMenu === "collections" ? "text-terracotta" : ""
              }`}
            >
              Collections
              <ChevronDown className="h-3 w-3" />
            </button>

            <button
              onClick={() => onNavigateCatalog({ category: "lighting" })}
              className="py-6 text-charcoal hover:text-terracotta transition-colors"
            >
              Lighting
            </button>

            <button
              onClick={() => onNavigateCatalog({ category: "decor" })}
              className="py-6 text-charcoal hover:text-terracotta transition-colors"
            >
              Decor
            </button>

            <button
              onClick={() => onNavigateCatalog({ room: "outdoor" })}
              className="py-6 text-charcoal hover:text-terracotta transition-colors"
            >
              Outdoor
            </button>

            <button
              onClick={() => onNavigateCatalog()}
              className="py-6 text-terracotta hover:text-terracotta-dark transition-colors font-bold"
            >
              Deals
            </button>
          </nav>

          {/* Right: Actions (Search, Wishlist, Cart, Persona Switcher) */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Search Trigger */}
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search catalog"
              className="p-2 text-charcoal hover:text-terracotta transition-colors rounded-sm hover:bg-light-grey"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Wishlist */}
            <button
              onClick={onNavigateAccount}
              aria-label={`Wishlist (${wishlistCount()} items)`}
              className="relative p-2 text-charcoal hover:text-terracotta transition-colors rounded-sm hover:bg-light-grey"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount() > 0 && (
                <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-terracotta text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount()}
                </span>
              )}
            </button>

            {/* Cart Trigger */}
            <button
              onClick={openCart}
              aria-label={`Shopping Cart (${cartCount()} items)`}
              className="relative p-2 text-charcoal hover:text-terracotta transition-colors rounded-sm hover:bg-light-grey"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount() > 0 && (
                <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-charcoal text-white text-[10px] font-bold flex items-center justify-center">
                  {cartCount()}
                </span>
              )}
            </button>

            {/* Persona Switcher / Profile */}
            <div className="relative">
              <button
                onClick={() => setIsPersonaMenuOpen(!isPersonaMenuOpen)}
                className="flex items-center gap-1.5 p-1.5 border border-border hover:border-charcoal rounded-sm transition-colors text-xs font-medium"
              >
                <div className="w-6 h-6 rounded-sm bg-warm-stone/40 flex items-center justify-center text-charcoal">
                  {activeRole === "admin" ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-charcoal" />
                  ) : activeRole === "seller" ? (
                    <Store className="h-3.5 w-3.5 text-terracotta" />
                  ) : (
                    <User className="h-3.5 w-3.5 text-charcoal" />
                  )}
                </div>
                <span className="hidden md:inline capitalize">{activeRole}</span>
                <ChevronDown className="h-3 w-3 text-stone-muted" />
              </button>

              {/* Persona Dropdown */}
              {isPersonaMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-border shadow-dropdown rounded-sm p-2 z-50 animate-in fade-in slide-in-from-top-1">
                  <div className="px-3 py-2 border-b border-border mb-1">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-muted">
                      Active User
                    </p>
                    <p className="text-xs font-semibold text-charcoal truncate">
                      {currentUser.fullName}
                    </p>
                    <p className="text-[11px] text-stone-muted truncate">
                      {currentUser.email}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <button
                      onClick={() => handleRoleSelect("customer")}
                      className={`w-full text-left px-3 py-2 text-xs rounded-sm flex items-center gap-2.5 transition-colors ${
                        activeRole === "customer"
                          ? "bg-light-grey font-semibold text-charcoal"
                          : "hover:bg-parchment text-stone-muted hover:text-charcoal"
                      }`}
                    >
                      <User className="h-4 w-4" />
                      <div>
                        <span>Customer Storefront</span>
                        <span className="block text-[10px] text-stone-muted font-normal">
                          Eleanor Vance (Patron)
                        </span>
                      </div>
                    </button>

                    <button
                      onClick={() => handleRoleSelect("seller")}
                      className={`w-full text-left px-3 py-2 text-xs rounded-sm flex items-center gap-2.5 transition-colors ${
                        activeRole === "seller"
                          ? "bg-light-grey font-semibold text-charcoal"
                          : "hover:bg-parchment text-stone-muted hover:text-charcoal"
                      }`}
                    >
                      <Store className="h-4 w-4 text-terracotta" />
                      <div>
                        <span>Seller Portal</span>
                        <span className="block text-[10px] text-stone-muted font-normal">
                          Nordic Atelier Oslo
                        </span>
                      </div>
                    </button>

                    <button
                      onClick={() => handleRoleSelect("admin")}
                      className={`w-full text-left px-3 py-2 text-xs rounded-sm flex items-center gap-2.5 transition-colors ${
                        activeRole === "admin"
                          ? "bg-light-grey font-semibold text-charcoal"
                          : "hover:bg-parchment text-stone-muted hover:text-charcoal"
                      }`}
                    >
                      <ShieldCheck className="h-4 w-4 text-charcoal" />
                      <div>
                        <span>Marketplace Admin</span>
                        <span className="block text-[10px] text-stone-muted font-normal">
                          Marketplace Oversight
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mega Menu Overlay */}
        <MegaMenu
          isOpen={!!activeMegaMenu}
          activeTab={activeMegaMenu}
          onClose={() => setActiveMegaMenu(null)}
          onNavigate={handleNavClick}
        />
      </header>

      {/* Global Predictive Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={(p) => {
          onNavigateProduct(p);
          setIsSearchOpen(false);
        }}
      />
    </>
  );
}
