import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { ToastContainer } from "@/components/ui/Toast";
import { CartDrawer } from "@/features/cart/CartDrawer";
import { HomePage } from "@/features/home/HomePage";
import { ShopPage } from "@/features/catalog/ShopPage";
import { ProductDetailPage } from "@/features/product/ProductDetailPage";
import { MultiStepCheckout } from "@/features/checkout/MultiStepCheckout";
import { CustomerAccountView } from "@/features/account/CustomerAccountView";
import { SellerDashboard } from "@/features/seller/SellerDashboard";
import { AdminDashboard } from "@/features/admin/AdminDashboard";
import { Product, ProductFilters, RoomCategory, FurnitureCategory } from "@/types";
import { useAuthStore } from "@/stores/authStore";
import { api } from "@/services/api";

type ViewState = "home" | "shop" | "product" | "checkout" | "account" | "seller" | "admin";

export function App() {
  const { activeRole, switchUserRole } = useAuthStore();

  const [currentView, setCurrentView] = useState<ViewState>("home");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [shopFilters, setShopFilters] = useState<ProductFilters>({});
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Sync view when role switches
  useEffect(() => {
    if (activeRole === "seller" && currentView !== "seller") {
      setCurrentView("seller");
    } else if (activeRole === "admin" && currentView !== "admin") {
      setCurrentView("admin");
    }
  }, [activeRole]);

  // Scroll to top on view changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentView]);

  const handleNavigateHome = () => {
    setCurrentView("home");
  };

  const handleNavigateCatalog = (params?: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => {
    setShopFilters({
      roomCategory: params?.room || "all",
      category: params?.category || "all",
      collection: params?.collection || "all",
    });
    setCurrentView("shop");
  };

  const handleNavigateProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView("product");
  };

  const handleNavigateProductSlug = async (slug: string) => {
    const prod = await api.getProductBySlug(slug);
    if (prod) {
      setSelectedProduct(prod);
      setCurrentView("product");
    }
  };

  const handleNavigateAccount = () => {
    switchUserRole("customer");
    setCurrentView("account");
  };

  const handleNavigateSeller = () => {
    switchUserRole("seller");
    setCurrentView("seller");
  };

  const handleNavigateAdmin = () => {
    switchUserRole("admin");
    setCurrentView("admin");
  };

  // Render Portal Experience for Seller
  if (currentView === "seller") {
    return (
      <>
        <SellerDashboard onReturnToStorefront={handleNavigateHome} />
        <ToastContainer />
      </>
    );
  }

  // Render Portal Experience for Admin
  if (currentView === "admin") {
    return (
      <>
        <AdminDashboard onReturnToStorefront={handleNavigateHome} />
        <ToastContainer />
      </>
    );
  }

  // Render Customer Storefront Experience
  return (
    <div className="min-h-screen flex flex-col bg-parchment text-charcoal">
      <Header
        onNavigateHome={handleNavigateHome}
        onNavigateCatalog={handleNavigateCatalog}
        onNavigateProduct={handleNavigateProduct}
        onNavigateAccount={handleNavigateAccount}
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

        {currentView === "checkout" && (
          <MultiStepCheckout
            onOrderSuccess={() => {}}
            onReturnToShop={handleNavigateHome}
          />
        )}

        {currentView === "account" && (
          <CustomerAccountView
            onNavigateProduct={handleNavigateProduct}
            onExploreCatalog={() => handleNavigateCatalog()}
          />
        )}
      </main>

      <Footer
        onNavigateCatalog={handleNavigateCatalog}
        onNavigateSeller={handleNavigateSeller}
        onNavigateAdmin={handleNavigateAdmin}
      />

      {/* Slide-over Mini Cart Drawer */}
      <CartDrawer
        onProceedToCheckout={() => setCurrentView("checkout")}
        onNavigateProductSlug={handleNavigateProductSlug}
      />

      {/* Mobile Navigation Drawer */}
      <MobileNav
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        onNavigateCatalog={handleNavigateCatalog}
        onNavigateAccount={handleNavigateAccount}
        onNavigateSeller={handleNavigateSeller}
        onNavigateAdmin={handleNavigateAdmin}
      />

      {/* Toast Feedback */}
      <ToastContainer />
    </div>
  );
}
