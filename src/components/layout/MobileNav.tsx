import { X, ChevronRight, User, Store, ShieldCheck } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { FurnitureCategory, RoomCategory, UserRole } from "@/types";
import { useAuthStore } from "@/stores/authStore";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateCatalog: (params?: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => void;
  onNavigateAccount: () => void;
  onNavigateSeller: () => void;
  onNavigateAdmin: () => void;
}

export function MobileNav({
  isOpen,
  onClose,
  onNavigateCatalog,
  onNavigateAccount,
  onNavigateSeller,
  onNavigateAdmin,
}: MobileNavProps) {
  const { activeRole, switchUserRole } = useAuthStore();

  const handleCategoryClick = (params: {
    room?: RoomCategory;
    category?: FurnitureCategory;
    collection?: string;
  }) => {
    onNavigateCatalog(params);
    onClose();
  };

  const handleRoleClick = (role: UserRole) => {
    switchUserRole(role);
    onClose();
    if (role === "customer") onNavigateAccount();
    if (role === "seller") onNavigateSeller();
    if (role === "admin") onNavigateAdmin();
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} position="left" title="FurniView">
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
                key={room.id}
                onClick={() => handleCategoryClick({ room: room.id as RoomCategory })}
                className="w-full flex items-center justify-between py-2 text-sm text-charcoal hover:text-terracotta border-b border-border/50 text-left font-medium"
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
                key={cat.id}
                onClick={() =>
                  handleCategoryClick({ category: cat.id as FurnitureCategory })
                }
                className="w-full flex items-center justify-between py-2 text-sm text-charcoal hover:text-terracotta border-b border-border/50 text-left"
              >
                <span>{cat.label}</span>
                <ChevronRight className="h-4 w-4 text-stone-muted" />
              </button>
            ))}
          </div>
        </div>

        {/* Persona Switcher for demonstration */}
        <div className="pt-4 border-t border-border">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-stone-muted block mb-3">
            Switch Experience
          </span>
          <div className="space-y-2">
            <button
              onClick={() => handleRoleClick("customer")}
              className={`w-full flex items-center gap-3 p-3 rounded-sm border text-xs text-left ${
                activeRole === "customer"
                  ? "border-charcoal bg-parchment font-semibold"
                  : "border-border text-stone-muted"
              }`}
            >
              <User className="h-4 w-4" />
              <span>Customer Storefront</span>
            </button>

            <button
              onClick={() => handleRoleClick("seller")}
              className={`w-full flex items-center gap-3 p-3 rounded-sm border text-xs text-left ${
                activeRole === "seller"
                  ? "border-charcoal bg-parchment font-semibold"
                  : "border-border text-stone-muted"
              }`}
            >
              <Store className="h-4 w-4 text-terracotta" />
              <span>Seller Portal (Nordic Atelier)</span>
            </button>

            <button
              onClick={() => handleRoleClick("admin")}
              className={`w-full flex items-center gap-3 p-3 rounded-sm border text-xs text-left ${
                activeRole === "admin"
                  ? "border-charcoal bg-parchment font-semibold"
                  : "border-border text-stone-muted"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Marketplace Admin Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    </Drawer>
  );
}
