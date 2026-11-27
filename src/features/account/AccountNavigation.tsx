import { Package, Heart, MapPin, User, Shield } from "lucide-react";

export type AccountTab = "orders" | "wishlist" | "addresses" | "profile" | "security";

interface AccountNavigationProps {
  activeTab: AccountTab;
  onSelectTab: (tab: AccountTab) => void;
  ordersCount: number;
  wishlistCount: number;
}

export function AccountNavigation({
  activeTab,
  onSelectTab,
  ordersCount,
  wishlistCount,
}: AccountNavigationProps) {
  const navItems: {
    id: AccountTab;
    label: string;
    mobileLabel: string;
    icon: typeof Package;
  }[] = [
    {
      id: "orders",
      label: `Orders & Tracking (${ordersCount})`,
      mobileLabel: `Orders (${ordersCount})`,
      icon: Package,
    },
    {
      id: "wishlist",
      label: `Wishlist (${wishlistCount})`,
      mobileLabel: `Wishlist (${wishlistCount})`,
      icon: Heart,
    },
    {
      id: "addresses",
      label: "Delivery Addresses",
      mobileLabel: "Addresses",
      icon: MapPin,
    },
    {
      id: "profile",
      label: "Account Details",
      mobileLabel: "Details",
      icon: User,
    },
    {
      id: "security",
      label: "Security Settings",
      mobileLabel: "Security",
      icon: Shield,
    },
  ];

  return (
    <>
      {/* Mobile Compact Horizontal Navigation */}
      <nav
        aria-label="Account sections mobile"
        className="lg:hidden flex overflow-x-auto gap-2 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-sm text-xs font-medium whitespace-nowrap border transition-colors shrink-0 ${
                isActive
                  ? "bg-charcoal text-white border-charcoal"
                  : "bg-white text-charcoal border-border hover:bg-parchment"
              }`}
            >
              <Icon className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Desktop Vertical Sidebar Navigation */}
      <nav
        aria-label="Account sections"
        className="hidden lg:block bg-white border border-border rounded-sm divide-y divide-border text-xs font-medium"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors ${
                isActive
                  ? "bg-parchment text-charcoal font-semibold border-l-2 border-charcoal"
                  : "text-stone-muted hover:text-charcoal hover:bg-parchment/40"
              }`}
            >
              <Icon className="h-4 w-4 stroke-[1.5] shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
