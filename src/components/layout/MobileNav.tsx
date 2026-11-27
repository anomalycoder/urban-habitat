import { ChevronRight, User, Heart, LogIn, LogOut, Store } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { FurnitureCategory, RoomCategory } from "@/types";
import { useAuthStore } from "@/stores/authStore";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateCatalog: (params?: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => void;
  onNavigateWishlist: () => void;
  onNavigateAccount: () => void;
  onNavigateAuth: (mode?: "login" | "register") => void;
  onNavigateSeller: () => void;
  onNavigateAdmin?: () => void;
}

export function MobileNav({
  isOpen,
  onClose,
  onNavigateCatalog,
  onNavigateWishlist,
  onNavigateAccount,
  onNavigateAuth,
  onNavigateSeller,
}: MobileNavProps) {
  const { currentUser, logout } = useAuthStore();

  const handleCategoryClick = (params: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => {
    onNavigateCatalog(params);
    onClose();
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} position="left" title="Urban Habitat">
      <div className="space-y-6">
        {/* Rooms Section */}
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-stone-muted block mb-3">
            Shop by Room
          </span>
          <div className="space-y-1">
            {[
              { id: "living", label: "Living Room" },
              { id: "dining", label: "Dining Room" },
              { id: "bedroom", label: "Master Bedroom" },
              { id: "office", label: "Home Office" },
              { id: "outdoor", label: "Outdoor & Terrace" },
            ].map((room) => (
              <button
                type="button"
                key={room.id}
                onClick={() => handleCategoryClick({ room: room.id as RoomCategory })}
                className="w-full flex items-center justify-between py-2.5 text-sm text-charcoal hover:text-terracotta border-b border-border/50 text-left font-medium"
              >
                <span>{room.label}</span>
                <ChevronRight className="h-4 w-4 text-stone-muted" />
              </button>
            ))}
          </div>
        </div>

        {/* Furniture Categories */}
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-stone-muted block mb-3">
            Categories
          </span>
          <div className="space-y-1">
            {[
              { id: "sofas", label: "Sofas & Sectionals" },
              { id: "chairs", label: "Lounge Chairs" },
              { id: "tables", label: "Tables" },
              { id: "storage", label: "Storage & Credenzas" },
              { id: "lighting", label: "Lighting" },
              { id: "decor", label: "Home Decor" },
            ].map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() =>
                  handleCategoryClick({ category: cat.id as FurnitureCategory })
                }
                className="w-full flex items-center justify-between py-2.5 text-sm text-charcoal hover:text-terracotta border-b border-border/50 text-left"
              >
                <span>{cat.label}</span>
                <ChevronRight className="h-4 w-4 text-stone-muted" />
              </button>
            ))}
          </div>
        </div>

        {/* Customer Account & Wishlist */}
        <div className="pt-4 border-t border-border">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-stone-muted block mb-3">
            Account &amp; Collection
          </span>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateWishlist();
              }}
              className="w-full flex items-center gap-3 p-3 min-h-[44px] rounded-sm border border-border text-xs text-charcoal hover:bg-parchment text-left"
            >
              <Heart className="h-4 w-4 stroke-[1.5]" />
              <span>Saved Pieces (Wishlist)</span>
            </button>

            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateAccount();
                  }}
                  className="w-full flex items-center gap-3 p-3 min-h-[44px] rounded-sm border border-charcoal bg-parchment text-xs font-semibold text-charcoal text-left"
                >
                  <User className="h-4 w-4 stroke-[1.5]" />
                  <span>My Account ({currentUser.fullName})</span>
                </button>

                {currentUser.role === "seller" && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateSeller();
                    }}
                    className="w-full flex items-center gap-3 p-3 min-h-[44px] rounded-sm border border-border text-xs text-terracotta-dark text-left"
                  >
                    <Store className="h-4 w-4 stroke-[1.5]" />
                    <span>Open Studio Portal</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={async () => {
                    onClose();
                    await logout();
                  }}
                  className="w-full flex items-center gap-3 p-3 min-h-[44px] rounded-sm border border-border text-xs text-rose-700 text-left"
                >
                  <LogOut className="h-4 w-4 stroke-[1.5]" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateAuth("login");
                }}
                className="w-full flex items-center gap-3 p-3 min-h-[44px] rounded-sm border border-charcoal bg-charcoal text-white text-xs font-medium text-left"
              >
                <LogIn className="h-4 w-4 stroke-[1.5]" />
                <span>Sign In / Create Account</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </Drawer>
  );
}
