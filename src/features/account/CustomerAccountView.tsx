import { useState, useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useCartStore } from "@/stores/cartStore";
import { api } from "@/services/api";
import { Order, Product } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  Package,
  Heart,
  User as UserIcon,
  MapPin,
  Truck,
  CheckCircle2,
  Trash2,
  ShoppingBag,
  Clock,
  ArrowRight,
} from "lucide-react";

interface CustomerAccountViewProps {
  onNavigateProduct: (product: Product) => void;
  onExploreCatalog: () => void;
}

export function CustomerAccountView({
  onNavigateProduct,
  onExploreCatalog,
}: CustomerAccountViewProps) {
  const { currentUser } = useAuthStore();
  const { items: wishlistItems, removeItem: removeWishlist, clearWishlist } = useWishlistStore();
  const { addItem: addToCart } = useCartStore();

  const [activeTab, setActiveTab] = useState<"orders" | "wishlist" | "addresses" | "profile">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedTrackingOrder, setSelectedTrackingOrder] = useState<Order | null>(null);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api.getCustomerOrders(currentUser.id).then((data) => {
      if (isMounted) {
        setOrders(data);
        setIsLoadingOrders(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [currentUser.id]);

  const handleMoveWishlistToCart = (product: Product) => {
    const variant = product.variants[0];
    if (!variant) return;

    addToCart({
      productId: product.id,
      variantId: variant.id,
      title: product.title,
      slug: product.slug,
      colorName: variant.colorName,
      hexColor: variant.hexColor,
      fabricName: variant.fabricName,
      unitPrice: product.basePrice + variant.priceAdjustment,
      quantity: 1,
      thumbnail: variant.images.hero,
      dimensions: product.dimensions,
      requiresFreight: product.requiresFreight,
      sellerName: product.sellerName,
    });
    removeWishlist(product.id);
  };

  const getStatusBadge = (status: Order["status"]) => {
    switch (status) {
      case "freight_dispatched":
        return <Badge variant="terracotta">Freight Dispatched</Badge>;
      case "delivered":
        return <Badge variant="dark">Delivered</Badge>;
      case "processing":
        return <Badge variant="stone">Crafting at Atelier</Badge>;
      case "paid":
        return <Badge variant="neutral">Payment Confirmed</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Account Hero Bar */}
      <div className="bg-white border border-border p-6 sm:p-8 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden bg-parchment border border-border shrink-0">
            <img
              src={currentUser.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-2xl text-charcoal font-normal">
                {currentUser.fullName}
              </h2>
              <Badge variant="stone">Patron Member</Badge>
            </div>
            <p className="text-xs text-stone-muted mt-0.5">{currentUser.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs text-stone-muted border-t sm:border-t-0 pt-4 sm:pt-0 border-border">
          <div>
            <span className="font-semibold text-charcoal text-sm block">
              {orders.length}
            </span>
            <span className="text-[11px] uppercase">Orders Placed</span>
          </div>
          <div className="h-8 w-px bg-border" />
          <div>
            <span className="font-semibold text-charcoal text-sm block">
              {wishlistItems.length}
            </span>
            <span className="text-[11px] uppercase">Saved Pieces</span>
          </div>
        </div>
      </div>

      {/* Tabs Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Navigation Sidebar (3 cols) */}
        <div className="lg:col-span-3">
          <nav className="bg-white border border-border rounded-sm divide-y divide-border text-xs font-medium">
            <button
              onClick={() => setActiveTab("orders")}
              className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors ${
                activeTab === "orders"
                  ? "bg-parchment text-charcoal font-semibold border-l-2 border-charcoal"
                  : "text-stone-muted hover:text-charcoal hover:bg-parchment/40"
              }`}
            >
              <Package className="h-4 w-4" />
              <span>Orders & Freight Tracking ({orders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("wishlist")}
              className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors ${
                activeTab === "wishlist"
                  ? "bg-parchment text-charcoal font-semibold border-l-2 border-charcoal"
                  : "text-stone-muted hover:text-charcoal hover:bg-parchment/40"
              }`}
            >
              <Heart className="h-4 w-4" />
              <span>Wishlist Collection ({wishlistItems.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("addresses")}
              className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors ${
                activeTab === "addresses"
                  ? "bg-parchment text-charcoal font-semibold border-l-2 border-charcoal"
                  : "text-stone-muted hover:text-charcoal hover:bg-parchment/40"
              }`}
            >
              <MapPin className="h-4 w-4" />
              <span>Delivery Addresses</span>
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors ${
                activeTab === "profile"
                  ? "bg-parchment text-charcoal font-semibold border-l-2 border-charcoal"
                  : "text-stone-muted hover:text-charcoal hover:bg-parchment/40"
              }`}
            >
              <UserIcon className="h-4 w-4" />
              <span>Account Credentials</span>
            </button>
          </nav>
        </div>

        {/* Right Content Area (9 cols) */}
        <div className="lg:col-span-9">
          {/* TAB 1: ORDERS & TRACKING */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl text-charcoal">Order History & Freight Logistics</h3>
                <span className="text-xs text-stone-muted">
                  All freight shipments include white-glove inside placement
                </span>
              </div>

              {isLoadingOrders ? (
                <div className="py-12 text-center text-xs text-stone-muted">
                  Loading order ledgers...
                </div>
              ) : orders.length === 0 ? (
                <EmptyState
                  title="No Orders Placed Yet"
                  description="You have not commissioned any furniture pieces. Explore our curated collections to start building your space."
                  actionLabel="Explore Collections"
                  onAction={onExploreCatalog}
                />
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-white border border-border p-6 rounded-sm shadow-subtle space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-semibold text-sm text-charcoal">
                              {ord.orderNumber}
                            </span>
                            {getStatusBadge(ord.status)}
                          </div>
                          <span className="text-xs text-stone-muted mt-1 block">
                            Placed on {new Date(ord.createdAt).toLocaleDateString()} • {ord.deliveryTier.replace(/_/g, " ")}
                          </span>
                        </div>
                        <div className="text-left sm:text-right">
                          <span className="font-semibold text-sm text-charcoal block">
                            {formatCurrency(ord.totalAmount)}
                          </span>
                          <span className="text-xs text-stone-muted">
                            {ord.items.length} {ord.items.length === 1 ? "item" : "items"}
                          </span>
                        </div>
                      </div>

                      {/* Items Row */}
                      <div className="divide-y divide-border/50">
                        {ord.items.map((it) => (
                          <div key={it.id} className="py-2.5 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-3">
                              <img
                                src={it.thumbnail}
                                alt=""
                                className="w-12 h-12 object-cover rounded-sm bg-parchment"
                              />
                              <div>
                                <p className="font-medium text-charcoal">{it.title}</p>
                                <p className="text-stone-muted">
                                  Finish: {it.colorName} • Qty {it.quantity}
                                </p>
                              </div>
                            </div>
                            <span className="font-medium text-charcoal">
                              {formatCurrency(it.totalPrice)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Freight Tracking Summary */}
                      <div className="bg-parchment p-3.5 rounded-sm border border-border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Truck className="h-4 w-4 text-terracotta shrink-0" />
                          <div>
                            <span className="font-semibold text-charcoal">
                              Carrier: {ord.freightCarrier || "Freight Line"}
                            </span>
                            <span className="text-stone-muted block">
                              Tracking: {ord.trackingNumber || "Assigned at dispatch"}
                            </span>
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedTrackingOrder(ord)}
                        >
                          View Live Freight Progress
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Order Tracking Modal */}
              {selectedTrackingOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-sm">
                  <div className="bg-white border border-border max-w-lg w-full p-6 sm:p-8 rounded-sm space-y-6 shadow-dropdown">
                    <div className="flex justify-between items-start border-b border-border pb-4">
                      <div>
                        <h4 className="font-serif text-xl text-charcoal">
                          Freight Logistics Tracking
                        </h4>
                        <p className="text-xs text-stone-muted">
                          Order {selectedTrackingOrder.orderNumber}
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedTrackingOrder(null)}
                        className="text-stone-muted hover:text-charcoal p-1"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 bg-parchment rounded-sm border border-border text-xs space-y-1.5">
                        <div className="flex justify-between">
                          <span className="text-stone-muted">Carrier:</span>
                          <span className="font-semibold text-charcoal">
                            {selectedTrackingOrder.freightCarrier}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-muted">BOL / Tracking:</span>
                          <span className="font-mono font-medium text-charcoal">
                            {selectedTrackingOrder.trackingNumber}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-muted">Appointment Window:</span>
                          <span className="font-medium text-emerald-900">
                            {selectedTrackingOrder.deliveryAppointmentWindow}
                          </span>
                        </div>
                      </div>

                      {/* Timeline Steps */}
                      <div className="space-y-4 pt-2">
                        {[
                          { title: "Order Confirmed & Commissioned", done: true, time: "Atelier notified" },
                          { title: "Hand-Crafting & Packaging", done: true, time: "Quality inspected" },
                          { title: "Freight Hub Dispatched", done: selectedTrackingOrder.status !== "paid" && selectedTrackingOrder.status !== "processing", time: "CEVA Logistics Hub" },
                          { title: "White-Glove Inside Placement", done: selectedTrackingOrder.status === "delivered", time: "Destination room" },
                        ].map((step, idx) => (
                          <div key={idx} className="flex items-start gap-3 text-xs">
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                                step.done ? "bg-emerald-800 text-white" : "border border-border text-stone-300"
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </div>
                            <div>
                              <p className={`font-medium ${step.done ? "text-charcoal" : "text-stone-400"}`}>
                                {step.title}
                              </p>
                              <p className="text-[11px] text-stone-muted">{step.time}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Button
                      variant="primary"
                      size="md"
                      className="w-full"
                      onClick={() => setSelectedTrackingOrder(null)}
                    >
                      Close Tracker
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: WISHLIST */}
          {activeTab === "wishlist" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-xl text-charcoal">Saved Wishlist Pieces</h3>
                  <p className="text-xs text-stone-muted">
                    Curated items saved for future interior design projects
                  </p>
                </div>
                {wishlistItems.length > 0 && (
                  <Button variant="outline" size="sm" onClick={clearWishlist}>
                    Clear Wishlist
                  </Button>
                )}
              </div>

              {wishlistItems.length === 0 ? (
                <EmptyState
                  icon={<Heart className="h-10 w-10 text-warm-stone stroke-[1.2]" />}
                  title="No Saved Furniture Pieces"
                  description="Browse the catalog and click the heart icon on any piece to save it to your project moodboard."
                  actionLabel="Browse Catalog"
                  onAction={onExploreCatalog}
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {wishlistItems.map((prod) => (
                    <div
                      key={prod.id}
                      className="bg-white border border-border p-4 rounded-sm space-y-3 flex flex-col justify-between"
                    >
                      <div
                        onClick={() => onNavigateProduct(prod)}
                        className="aspect-[4/5] bg-parchment rounded-sm overflow-hidden cursor-pointer"
                      >
                        <img
                          src={prod.variants[0]?.images.hero}
                          alt={prod.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      <div className="space-y-1">
                        <h4
                          onClick={() => onNavigateProduct(prod)}
                          className="font-serif text-base text-charcoal font-medium hover:text-terracotta cursor-pointer truncate"
                        >
                          {prod.title}
                        </h4>
                        <p className="text-xs text-stone-muted truncate">{prod.sellerName}</p>
                        <span className="font-semibold text-sm text-charcoal block">
                          {formatCurrency(prod.basePrice)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-border">
                        <Button
                          variant="primary"
                          size="sm"
                          className="flex-1 flex items-center justify-center gap-1.5"
                          onClick={() => handleMoveWishlistToCart(prod)}
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          Move to Bag
                        </Button>
                        <button
                          onClick={() => removeWishlist(prod.id)}
                          aria-label="Remove from wishlist"
                          className="p-2 text-stone-muted hover:text-rose-700 border border-border rounded-sm"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ADDRESSES */}
          {activeTab === "addresses" && (
            <div className="space-y-6">
              <h3 className="font-serif text-xl text-charcoal">Saved Delivery Addresses</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border-2 border-charcoal p-6 rounded-sm space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-white bg-charcoal px-2 py-0.5 rounded-sm">
                      Default Primary Destination
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm text-charcoal">
                    San Francisco Penthouse
                  </h4>
                  <p className="text-xs text-stone-muted leading-relaxed">
                    450 Sutter St, Penthouse B<br />
                    Suite 1400<br />
                    San Francisco, CA 94108<br />
                    United States
                  </p>
                  <p className="text-xs text-stone-muted">
                    Phone: +1 (415) 890-2134
                  </p>
                  <div className="text-[11px] text-emerald-800 bg-emerald-50 p-2 rounded-sm border border-emerald-200">
                    ✓ Verified Freight Access: Freight elevator available.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PROFILE */}
          {activeTab === "profile" && (
            <div className="space-y-6 bg-white border border-border p-8 rounded-sm">
              <h3 className="font-serif text-xl text-charcoal">Account Credentials</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-stone-muted block uppercase font-semibold text-[10px] mb-1">
                    Full Legal Name
                  </label>
                  <p className="font-medium text-charcoal text-sm p-2.5 bg-parchment rounded-sm border border-border">
                    {currentUser.fullName}
                  </p>
                </div>
                <div>
                  <label className="text-stone-muted block uppercase font-semibold text-[10px] mb-1">
                    Email Address
                  </label>
                  <p className="font-medium text-charcoal text-sm p-2.5 bg-parchment rounded-sm border border-border">
                    {currentUser.email}
                  </p>
                </div>
                <div>
                  <label className="text-stone-muted block uppercase font-semibold text-[10px] mb-1">
                    Phone Number
                  </label>
                  <p className="font-medium text-charcoal text-sm p-2.5 bg-parchment rounded-sm border border-border">
                    {currentUser.phone || "+1 (415) 890-2134"}
                  </p>
                </div>
                <div>
                  <label className="text-stone-muted block uppercase font-semibold text-[10px] mb-1">
                    Patron Level
                  </label>
                  <p className="font-medium text-charcoal text-sm p-2.5 bg-parchment rounded-sm border border-border">
                    Architectural Collector (Tier 1)
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
