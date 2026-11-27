import {
  User as UserIcon,
  Package,
  Heart,
  MapPin,
  Settings,
  LogOut,
  LogIn,
  UserPlus,
  Store,
  ShieldCheck,
} from "lucide-react";
import { User } from "@/types";
import { SafeImage } from "@/components/ui/SafeImage";

interface ProfileDropdownProps {
  currentUser: User | null;
  onClose: () => void;
  onNavigateAccountTab: (
    tab: "orders" | "wishlist" | "addresses" | "profile" | "security"
  ) => void;
  onNavigateWishlist: () => void;
  onNavigateAuth: (mode: "login" | "register") => void;
  onNavigateSellerPortal: () => void;
  onNavigateAdminPortal: () => void;
  onSignOut: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function ProfileDropdown({
  currentUser,
  onClose,
  onNavigateAccountTab,
  onNavigateWishlist,
  onNavigateAuth,
  onNavigateSellerPortal,
  onNavigateAdminPortal,
  onSignOut,
}: ProfileDropdownProps) {
  if (!currentUser) {
    return (
      <div
        role="menu"
        aria-label="Account options"
        className="absolute right-0 mt-2 w-64 bg-white border border-border shadow-dropdown rounded-sm p-2 z-50"
      >
        <div className="px-3 py-2.5 border-b border-border mb-1.5">
          <p className="text-xs font-medium text-charcoal">Welcome to FurniView</p>
          <p className="text-[11px] text-stone-muted mt-0.5 font-body">
            Sign in to view orders or sync your saved pieces.
          </p>
        </div>

        <div className="space-y-1">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onNavigateAuth("login");
            }}
            className="w-full text-left px-3 py-2 text-xs rounded-sm flex items-center gap-2.5 text-charcoal hover:bg-parchment transition-colors font-medium"
          >
            <LogIn className="h-4 w-4 stroke-[1.5]" />
            <span>Sign In</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onNavigateAuth("register");
            }}
            className="w-full text-left px-3 py-2 text-xs rounded-sm flex items-center gap-2.5 text-stone-muted hover:text-charcoal hover:bg-parchment transition-colors"
          >
            <UserPlus className="h-4 w-4 stroke-[1.5]" />
            <span>Create Account</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onNavigateWishlist();
            }}
            className="w-full text-left px-3 py-2 text-xs rounded-sm flex items-center gap-2.5 text-stone-muted hover:text-charcoal hover:bg-parchment transition-colors border-t border-border/60 mt-1 pt-2.5"
          >
            <Heart className="h-4 w-4 stroke-[1.5]" />
            <span>Saved Wishlist</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="menu"
      aria-label="Customer account menu"
      className="absolute right-0 mt-2 w-64 bg-white border border-border shadow-dropdown rounded-sm p-2 z-50"
    >
      {/* Customer Header */}
      <div className="px-3 py-2.5 border-b border-border mb-1.5 flex items-center gap-3">
        {currentUser.avatarUrl ? (
          <SafeImage
            src={currentUser.avatarUrl}
            fallbackSrc="/product-chair-1.jpg"
            alt={currentUser.fullName}
            containerClassName="w-9 h-9 rounded-full border border-border shrink-0"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-parchment border border-border flex items-center justify-center text-xs font-semibold text-charcoal shrink-0">
            {getInitials(currentUser.fullName)}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-xs font-semibold text-charcoal truncate">
            {currentUser.fullName}
          </p>
          <p className="text-[11px] text-stone-muted truncate font-body">
            {currentUser.email}
          </p>
        </div>
      </div>

      {/* Customer Account Links */}
      <div className="space-y-0.5 text-xs">
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onNavigateAccountTab("profile");
          }}
          className="w-full text-left px-3 py-2 rounded-sm flex items-center gap-2.5 text-charcoal hover:bg-parchment transition-colors"
        >
          <UserIcon className="h-4 w-4 stroke-[1.5] text-stone-muted" />
          <span>My Account</span>
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onNavigateAccountTab("orders");
          }}
          className="w-full text-left px-3 py-2 rounded-sm flex items-center gap-2.5 text-charcoal hover:bg-parchment transition-colors"
        >
          <Package className="h-4 w-4 stroke-[1.5] text-stone-muted" />
          <span>My Orders</span>
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onNavigateWishlist();
          }}
          className="w-full text-left px-3 py-2 rounded-sm flex items-center gap-2.5 text-charcoal hover:bg-parchment transition-colors"
        >
          <Heart className="h-4 w-4 stroke-[1.5] text-stone-muted" />
          <span>My Wishlist</span>
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onNavigateAccountTab("addresses");
          }}
          className="w-full text-left px-3 py-2 rounded-sm flex items-center gap-2.5 text-charcoal hover:bg-parchment transition-colors"
        >
          <MapPin className="h-4 w-4 stroke-[1.5] text-stone-muted" />
          <span>Delivery Addresses</span>
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onNavigateAccountTab("security");
          }}
          className="w-full text-left px-3 py-2 rounded-sm flex items-center gap-2.5 text-charcoal hover:bg-parchment transition-colors"
        >
          <Settings className="h-4 w-4 stroke-[1.5] text-stone-muted" />
          <span>Account Settings</span>
        </button>

        {/* Only show authorized workspace link if backend verified this authenticated user's role */}
        {currentUser.role === "seller" && (
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onNavigateSellerPortal();
            }}
            className="w-full text-left px-3 py-2 rounded-sm flex items-center gap-2.5 text-terracotta-dark hover:bg-parchment transition-colors border-t border-border/60 mt-1 pt-2"
          >
            <Store className="h-4 w-4 stroke-[1.5]" />
            <span>Open Studio Portal</span>
          </button>
        )}

        {currentUser.role === "admin" && (
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onNavigateAdminPortal();
            }}
            className="w-full text-left px-3 py-2 rounded-sm flex items-center gap-2.5 text-charcoal font-medium hover:bg-parchment transition-colors border-t border-border/60 mt-1 pt-2"
          >
            <ShieldCheck className="h-4 w-4 stroke-[1.5]" />
            <span>Open Admin Dashboard</span>
          </button>
        )}

        <div className="pt-1 mt-1 border-t border-border">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onSignOut();
            }}
            className="w-full text-left px-3 py-2 rounded-sm flex items-center gap-2.5 text-rose-700 hover:bg-rose-50 transition-colors font-medium"
          >
            <LogOut className="h-4 w-4 stroke-[1.5]" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
