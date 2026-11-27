import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { ToastContainer } from "@/components/ui/Toast";
import { CartDrawer } from "@/features/cart/CartDrawer";
import { CartPage } from "@/features/cart/CartPage";
import { WishlistPage } from "@/features/wishlist/WishlistPage";
import { HomePage } from "@/features/home/HomePage";
import { ShopPage } from "@/features/catalog/ShopPage";
import { ProductDetailPage } from "@/features/product/ProductDetailPage";
import { MultiStepCheckout } from "@/features/checkout/MultiStepCheckout";
import { CustomerAccountView } from "@/features/account/CustomerAccountView";
import { AccountTab } from "@/features/account/AccountNavigation";
import { AuthPage } from "@/features/auth/AuthPage";
import { AuthMode } from "@/features/auth/AuthForm";
import { SellerDashboard } from "@/features/seller/SellerDashboard";
import { AdminDashboard } from "@/features/admin/AdminDashboard";
import { Product, ProductFilters, RoomCategory, FurnitureCategory, User } from "@/types";
import { useAuthStore } from "@/stores/authStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useCartStore } from "@/stores/cartStore";
import { api } from "@/services/api";

type ViewState =
  | "home"
  | "shop"
  | "product"
  | "wishlist"
  | "cart"
  | "checkout"
  | "account"
  | "auth"
  | "seller"
  | "admin";

function parseFiltersFromSearch(search: string): ProductFilters {
  const params = new URLSearchParams(search);
  const room = params.get("room") as RoomCategory | "all" | null;
  const category = params.get("category") as FurnitureCategory | "all" | null;
  const collection = params.get("collection");
  const q = params.get("q");
  const minPrice = params.get("minPrice");
  const maxPrice = params.get("maxPrice");
  const inStock = params.get("inStock") === "true";
  const readyToShip = params.get("readyToShip") === "true";
  const sort = params.get("sort") as ProductFilters["sortBy"] | null;
  const page = params.get("page");

  return {
    roomCategory: room || "all",
    category: category || "all",
    collection: collection || "all",
    searchQuery: q || "",
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    inStockOnly: inStock || undefined,
    readyToShipOnly: readyToShip || undefined,
    sortBy: sort || "featured",
    page: page ? Number(page) : 1,
  };
}

export function buildShopUrl(filters: ProductFilters): string {
  const params = new URLSearchParams();
  if (filters.roomCategory && filters.roomCategory !== "all") {
    params.set("room", filters.roomCategory);
  }
  if (filters.category && filters.category !== "all") {
    params.set("category", filters.category);
  }
  if (filters.collection && filters.collection !== "all") {
    params.set("collection", filters.collection);
  }
  if (filters.searchQuery) {
    params.set("q", filters.searchQuery);
  }
  if (filters.minPrice !== undefined) {
    params.set("minPrice", String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined) {
    params.set("maxPrice", String(filters.maxPrice));
  }
  if (filters.inStockOnly) {
    params.set("inStock", "true");
  }
  if (filters.readyToShipOnly) {
    params.set("readyToShip", "true");
  }
  if (filters.sortBy && filters.sortBy !== "featured") {
    params.set("sort", filters.sortBy);
  }
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }
  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

function getInitialRouteView(): ViewState {
  if (typeof window === "undefined") return "home";
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path === "/admin" || path.startsWith("/admin/") || hash === "#/admin") {
    return "admin";
  }
  if (path === "/seller" || path.startsWith("/seller/") || hash === "#/seller") {
    return "seller";
  }
  if (path === "/login" || path === "/signin" || hash === "#/login") {
    return "auth";
  }
  if (path === "/wishlist" || hash === "#/wishlist") {
    return "wishlist";
  }
  if (path === "/cart" || path === "/bag" || hash === "#/cart") {
    return "cart";
  }
  if (path === "/checkout" || hash === "#/checkout") {
    return "checkout";
  }
  if (path === "/account" || path.startsWith("/account/") || hash === "#/account") {
    return "account";
  }
  if (path === "/shop" || path.startsWith("/shop/") || hash === "#/shop") {
    return "shop";
  }
  if (path.startsWith("/product/")) {
    return "product";
  }
  return "home";
}

function pushAppRoute(url: string, state: unknown = null) {
  if (typeof window === "undefined") return;
  const current = window.location.pathname + window.location.search;
  if (current !== url) {
    window.history.pushState(state, "", url);
  }
}

export function App() {
  const { currentUser, sessionExpiredMessage, hydrateSession } = useAuthStore();

  const [currentView, setCurrentView] = useState<ViewState>(getInitialRouteView);
  const [accountTab, setAccountTab] = useState<AccountTab>("orders");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [postAuthView, setPostAuthView] = useState<ViewState | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [shopFilters, setShopFilters] = useState<ProductFilters>(() =>
    typeof window !== "undefined" ? parseFiltersFromSearch(window.location.search) : {}
  );
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Hydrate server session on app mount and sync backend cart/wishlist if logged in
  useEffect(() => {
    hydrateSession().then(() => {
      if (useAuthStore.getState().currentUser) {
        void useWishlistStore.getState().loadFromBackend();
        void useCartStore.getState().refreshFromBackend();
      }
    });
  }, [hydrateSession]);

  // Hydrate direct /product/:slug URL on initial load
  useEffect(() => {
    if (typeof window === "undefined") return;
    const path = window.location.pathname;
    if (path.startsWith("/product/") && !selectedProduct) {
      const slug = decodeURIComponent(path.replace("/product/", "").split("/")[0]);
      if (slug) {
        api.getProductBySlug(slug).then((prod) => {
          if (prod) setSelectedProduct(prod);
          else setCurrentView("shop");
        });
      }
    }
  }, [selectedProduct]);

  // Sync URL popstate / hashchange so browser Back/Forward navigates within the app
  useEffect(() => {
    const syncFromUrl = (event?: PopStateEvent) => {
      const nextView = getInitialRouteView();
      setCurrentView(nextView);

      if (nextView === "shop") {
        setShopFilters(parseFiltersFromSearch(window.location.search));
      } else if (nextView === "product") {
        const stateProduct = (event?.state as { product?: Product } | null)?.product;
        if (stateProduct) {
          setSelectedProduct(stateProduct);
        } else {
          const slug = decodeURIComponent(
            window.location.pathname.replace("/product/", "").split("/")[0]
          );
          if (slug) {
            api.getProductBySlug(slug).then((prod) => {
              if (prod) setSelectedProduct(prod);
            });
          }
        }
      } else if (nextView === "account") {
        const tabParam = new URLSearchParams(window.location.search).get("tab") as AccountTab | null;
        if (tabParam) setAccountTab(tabParam);
      }
    };
    window.addEventListener("popstate", syncFromUrl);
    window.addEventListener("hashchange", () => syncFromUrl());
    return () => {
      window.removeEventListener("popstate", syncFromUrl);
      window.removeEventListener("hashchange", () => syncFromUrl());
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentView]);

  const handleNavigateHome = () => {
    pushAppRoute("/");
    setCurrentView("home");
  };

  const handleNavigateCatalog = (params?: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
    searchQuery?: string;
  }) => {
    const nextFilters: ProductFilters = {
      roomCategory: params?.room || "all",
      category: params?.category || "all",
      collection: params?.collection || "all",
      searchQuery: params?.searchQuery || "",
      sortBy: "featured",
      page: 1,
    };
    setShopFilters(nextFilters);
    pushAppRoute(buildShopUrl(nextFilters));
    setCurrentView("shop");
  };

  const handleNavigateProduct = (product: Product) => {
    setSelectedProduct(product);
    pushAppRoute(`/product/${encodeURIComponent(product.slug)}`, { product });
    setCurrentView("product");
  };

  const handleNavigateProductSlug = async (slug: string) => {
    const prod = await api.getProductBySlug(slug);
    if (prod) {
      setSelectedProduct(prod);
      pushAppRoute(`/product/${encodeURIComponent(prod.slug)}`, { product: prod });
      setCurrentView("product");
    }
  };

  const handleNavigateWishlist = () => {
    pushAppRoute("/wishlist");
    setCurrentView("wishlist");
  };

  const handleNavigateCart = () => {
    pushAppRoute("/cart");
    setCurrentView("cart");
  };

  const handleNavigateCheckout = () => {
    pushAppRoute("/checkout");
    setCurrentView("checkout");
  };

  const handleNavigateAuth = (mode: AuthMode = "login", intendedView: ViewState | null = null) => {
    setAuthMode(mode);
    setPostAuthView(intendedView);
    pushAppRoute("/login");
    setCurrentView("auth");
  };

  const handleNavigateAccount = (tab: AccountTab = "orders") => {
    setAccountTab(tab);
    if (!useAuthStore.getState().currentUser) {
      handleNavigateAuth("login", "account");
      return;
    }
    pushAppRoute(`/account?tab=${encodeURIComponent(tab)}`);
    setCurrentView("account");
  };

  const handleNavigateSeller = () => {
    const user = useAuthStore.getState().currentUser;
    if (!user || (user.role !== "seller" && user.role !== "admin")) {
      handleNavigateAuth("login", "seller");
      return;
    }
    pushAppRoute("/seller");
    setCurrentView("seller");
  };

  const handleNavigateAdmin = () => {
    pushAppRoute("/admin");
    setCurrentView("admin");
  };

  const handleAuthSuccess = (user: User) => {
    // Route based on authoritative server role directly from unified login
    if (user.role === "admin") {
      pushAppRoute("/admin");
      setCurrentView("admin");
      return;
    }
    if (user.role === "seller" && (postAuthView === "seller" || postAuthView === null)) {
      pushAppRoute("/seller");
      setCurrentView("seller");
      return;
    }
    if (postAuthView && postAuthView !== "auth" && postAuthView !== "admin") {
      const target = postAuthView;
      setPostAuthView(null);
      if (target === "account") pushAppRoute(`/account?tab=${encodeURIComponent(accountTab)}`);
      else if (target === "checkout") pushAppRoute("/checkout");
      else if (target === "cart") pushAppRoute("/cart");
      else if (target === "wishlist") pushAppRoute("/wishlist");
      else if (target === "shop") pushAppRoute(buildShopUrl(shopFilters));
      setCurrentView(target);
      return;
    }
    pushAppRoute("/");
    setCurrentView("home");
  };

  // Dedicated Unified Auth Route / View
  if (currentView === "auth") {
    return (
      <>
        <AuthPage
          initialMode={authMode}
          sessionNotice={sessionExpiredMessage}
          onSuccess={handleAuthSuccess}
          onReturnToStorefront={handleNavigateHome}
        />
        <ToastContainer />
      </>
    );
  }

  // Protected Seller Portal
  if (currentView === "seller") {
    if (!currentUser || (currentUser.role !== "seller" && currentUser.role !== "admin")) {
      return (
        <>
          <AuthPage
            initialMode="login"
            sessionNotice="Please sign in with an authorized Artisan Studio account."
            onSuccess={handleAuthSuccess}
            onReturnToStorefront={handleNavigateHome}
          />
          <ToastContainer />
        </>
      );
    }
    return (
      <>
        <SellerDashboard onReturnToStorefront={handleNavigateHome} />
        <ToastContainer />
      </>
    );
  }

  // Protected Admin Portal Route (/admin) — authenticates directly via unified Login
  if (currentView === "admin") {
    if (!currentUser || currentUser.role !== "admin") {
      return (
        <>
          <AuthPage
            initialMode="login"
            sessionNotice="Sign in with an administrator account to access the Marketplace Admin Console."
            onSuccess={handleAuthSuccess}
            onReturnToStorefront={handleNavigateHome}
          />
          <ToastContainer />
        </>
      );
    }
    return (
      <>
        <AdminDashboard onReturnToStorefront={handleNavigateHome} />
        <ToastContainer />
      </>
    );
  }

  // Protected Account View redirect guard
  if (currentView === "account" && !currentUser) {
    return (
      <>
        <AuthPage
          initialMode="login"
          sessionNotice={sessionExpiredMessage}
          onSuccess={handleAuthSuccess}
          onReturnToStorefront={handleNavigateHome}
        />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-charcoal">
      <Header
        onNavigateHome={handleNavigateHome}
        onNavigateCatalog={handleNavigateCatalog}
        onNavigateProduct={handleNavigateProduct}
        onNavigateWishlist={handleNavigateWishlist}
        onNavigateAccount={handleNavigateAccount}
        onNavigateAuth={(mode) => handleNavigateAuth(mode || "login")}
        onNavigateSeller={handleNavigateSeller}
        onNavigateAdmin={handleNavigateAdmin}
        onOpenMobileNav={() => setIsMobileNavOpen(true)}
      />

      <main className="flex-1">
        {currentView === "home" && (
          <HomePage
            onNavigateCatalog={handleNavigateCatalog}
            onNavigateProduct={handleNavigateProduct}
          />
        )}

        {currentView === "shop" && (
          <ShopPage
            initialFilters={shopFilters}
            onNavigateHome={handleNavigateHome}
            onNavigateProduct={handleNavigateProduct}
          />
        )}

        {currentView === "product" && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            onNavigateHome={handleNavigateHome}
            onNavigateCatalog={handleNavigateCatalog}
            onSelectRelated={handleNavigateProduct}
          />
        )}

        {currentView === "wishlist" && (
          <WishlistPage
            onNavigateProduct={handleNavigateProduct}
            onExploreCatalog={() => handleNavigateCatalog()}
          />
        )}

        {currentView === "cart" && (
          <CartPage
            onExploreCatalog={() => handleNavigateCatalog()}
            onDiscoverNewArrivals={() => handleNavigateCatalog({})}
            onProceedToCheckout={handleNavigateCheckout}
            onNavigateProductSlug={handleNavigateProductSlug}
          />
        )}

        {currentView === "checkout" && (
          <MultiStepCheckout
            onOrderSuccess={() => {}}
            onReturnToShop={handleNavigateHome}
          />
        )}

        {currentView === "account" && currentUser && (
          <CustomerAccountView
            initialTab={accountTab}
            onNavigateProduct={handleNavigateProduct}
            onExploreCatalog={() => handleNavigateCatalog()}
            onSignedOut={handleNavigateHome}
          />
        )}
      </main>

      <Footer
        onNavigateCatalog={handleNavigateCatalog}
        onNavigateSeller={handleNavigateSeller}
      />

      <CartDrawer
        onProceedToCheckout={handleNavigateCheckout}
        onViewBagPage={handleNavigateCart}
        onExploreCatalog={() => handleNavigateCatalog()}
        onDiscoverNewArrivals={() => handleNavigateCatalog({})}
        onNavigateProductSlug={handleNavigateProductSlug}
      />

      <MobileNav
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        onNavigateCatalog={handleNavigateCatalog}
        onNavigateWishlist={handleNavigateWishlist}
        onNavigateAccount={() => handleNavigateAccount("orders")}
        onNavigateAuth={(mode) => handleNavigateAuth(mode || "login")}
        onNavigateSeller={handleNavigateSeller}
      />

      <ToastContainer />
    </div>
  );
}
