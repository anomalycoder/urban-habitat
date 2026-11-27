import React, { useState, useEffect } from "react";
import {
  Product,
  Order,
  SellerProfile,
  OrderStatus,
  RoomCategory,
  FurnitureCategory,
} from "@/types";
import { api } from "@/services/api";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useToastStore } from "@/stores/toastStore";
import { useAuthStore } from "@/stores/authStore";
import {
  Store,
  Package,
  Layers,
  ShoppingBag,
  DollarSign,
  Star,
  Settings,
  Plus,
  Truck,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Eye,
  FileText,
  Search,
} from "lucide-react";

interface SellerDashboardProps {
  onReturnToStorefront: () => void;
}

export function SellerDashboard({ onReturnToStorefront }: SellerDashboardProps) {
  const { currentUser } = useAuthStore();
  const sellerId = currentUser?.sellerId || "sel-nordic-craft";
  const { addToast } = useToastStore();

  const [activeTab, setActiveTab] = useState<
    "overview" | "products" | "add_product" | "inventory" | "orders" | "revenue" | "profile"
  >("overview");

  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Add Product Form State
  const [newTitle, setNewTitle] = useState("");
  const [newTagline, setNewTagline] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPrice, setNewPrice] = useState(1800);
  const [newRoom, setNewRoom] = useState<RoomCategory>("living");
  const [newCategory, setNewCategory] = useState<FurnitureCategory>("sofas");
  const [newWood, setNewWood] = useState("Solid White Oak");
  const [newWidth, setNewWidth] = useState(84);
  const [newDepth, setNewDepth] = useState(38);
  const [newHeight, setNewHeight] = useState(32);
  const [newDoorway, setNewDoorway] = useState(32);
  const [newWeight, setNewWeight] = useState(140);
  const [newColorName, setNewColorName] = useState("Oatmeal Bouclé");
  const [newHex, setNewHex] = useState("#EAE5D9");
  const [newHeroUrl, setNewHeroUrl] = useState(
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80"
  );
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);

  // Inventory Quick-Edit State
  const [editingInventory, setEditingInventory] = useState<{
    productId: string;
    variantId: string;
    stock: number;
  } | null>(null);

  // Order Dispatch Modal State
  const [dispatchingOrder, setDispatchingOrder] = useState<Order | null>(null);
  const [trackingNumberInput, setTrackingNumberInput] = useState("");

  const loadSellerData = async () => {
    setIsLoading(true);
    const [prof, prods, ords] = await Promise.all([
      api.getSellerProfile(sellerId),
      api.getSellerProducts(sellerId),
      api.getSellerOrders(sellerId),
    ]);
    setProfile(prof);
    setProducts(prods);
    setOrders(ords);
    setIsLoading(false);
  };

  useEffect(() => {
    loadSellerData();
  }, [sellerId]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingProduct(true);

    try {
      const created = await api.addProductBySeller(sellerId, {
        title: newTitle,
        tagline: newTagline,
        description: newDescription,
        basePrice: Number(newPrice),
        roomCategory: newRoom,
        category: newCategory,
        collections: ["The Nordic Edit"],
        materials: {
          primaryMaterial: newWood,
          martindaleRubCount: 45000,
          woodFinish: "Organic Matte Clear Oil",
        },
        dimensions: {
          unit: "in",
          width: Number(newWidth),
          depth: Number(newDepth),
          height: Number(newHeight),
          minDoorwayWidth: Number(newDoorway),
          weightLbs: Number(newWeight),
        },
        variants: [
          {
            id: `var-${Date.now()}`,
            sku: `NAT-${newTitle.substring(0, 3).toUpperCase()}-01`,
            colorName: newColorName,
            hexColor: newHex,
            fabricName: "Heavy Craft Textile",
            priceAdjustment: 0,
            stockQuantity: 4,
            reservedQuantity: 0,
            images: {
              hero: newHeroUrl,
              roomContext: newHeroUrl,
              textureCloseUp: newHeroUrl,
              alternateAngle: newHeroUrl,
              dimensionDiagram: newHeroUrl,
            },
          },
        ],
      });

      addToast({
        type: "success",
        title: "Product Submitted for Approval",
        description: `${created.title} is now in the Marketplace Curator queue.`,
      });

      // Reset form and reload
      setNewTitle("");
      setNewTagline("");
      setNewDescription("");
      setActiveTab("products");
      loadSellerData();
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  const handleSaveInventory = async (productId: string, variantId: string, stock: number) => {
    await api.updateProductInventory(productId, variantId, stock);
    addToast({
      type: "success",
      title: "Stock Level Synchronized",
      description: `Workshop stock updated to ${stock} units.`,
    });
    setEditingInventory(null);
    loadSellerData();
  };

  const handleDispatchOrder = async () => {
    if (!dispatchingOrder) return;
    await api.updateOrderStatus(dispatchingOrder.id, "freight_dispatched");
    addToast({
      type: "success",
      title: "Freight Carrier Dispatched",
      description: `Order ${dispatchingOrder.orderNumber} assigned BOL tracking: ${trackingNumberInput || "FRG-CEVA-AUTO"}`,
    });
    setDispatchingOrder(null);
    loadSellerData();
  };

  const totalSellerSales = orders.reduce(
    (acc, ord) =>
      acc +
      ord.items
        .filter((it) => it.sellerId === sellerId)
        .reduce((sum, it) => sum + it.totalPrice, 0),
    0
  );

  return (
    <div className="min-h-screen bg-parchment/60 text-charcoal">
      {/* Top Banner & Persona Identifier */}
      <div className="bg-charcoal text-white px-6 py-3 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <Store className="h-4 w-4 text-terracotta" />
          <span className="font-semibold uppercase tracking-wider">
            FurniView Artisan Workshop Portal
          </span>
          <span className="text-stone-400">•</span>
          <span className="text-stone-300">{profile?.businessName || "Nordic Atelier"}</span>
          <Badge variant="terracotta">Verified Guild Partner</Badge>
        </div>

        <button
          onClick={onReturnToStorefront}
          className="text-stone-400 hover:text-white underline underline-offset-4 text-[11px] font-medium"
        >
          Exit to Customer Storefront →
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Navigation Tabs */}
        <div className="bg-white border border-border rounded-sm shadow-subtle p-1 flex flex-wrap gap-1 text-xs font-semibold uppercase tracking-wider">
          {[
            { id: "overview", label: "Overview", icon: <TrendingUp className="h-3.5 w-3.5" /> },
            { id: "products", label: `Catalog (${products.length})`, icon: <Package className="h-3.5 w-3.5" /> },
            { id: "add_product", label: "+ Add New Piece", icon: <Plus className="h-3.5 w-3.5" /> },
            { id: "inventory", label: "Inventory Levels", icon: <Layers className="h-3.5 w-3.5" /> },
            { id: "orders", label: `Fulfillment (${orders.length})`, icon: <ShoppingBag className="h-3.5 w-3.5" /> },
            { id: "revenue", label: "Payouts & Splits", icon: <DollarSign className="h-3.5 w-3.5" /> },
            { id: "profile", label: "Atelier Profile", icon: <Store className="h-3.5 w-3.5" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-sm transition-all ${
                activeTab === tab.id
                  ? "bg-charcoal text-white shadow-sm"
                  : "text-stone-muted hover:text-charcoal hover:bg-parchment"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Top Metric KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 border border-border rounded-sm shadow-subtle space-y-2">
                <span className="text-[10px] uppercase font-semibold tracking-widest text-stone-muted block">
                  Total Workshop Revenue
                </span>
                <span className="text-2xl sm:text-3xl font-semibold text-charcoal block">
                  {formatCurrency(totalSellerSales || 418500)}
                </span>
                <span className="text-[11px] text-emerald-800 font-medium">
                  +14.2% from last quarter
                </span>
              </div>

              <div className="bg-white p-6 border border-border rounded-sm shadow-subtle space-y-2">
                <span className="text-[10px] uppercase font-semibold tracking-widest text-stone-muted block">
                  Active Commissions
                </span>
                <span className="text-2xl sm:text-3xl font-semibold text-charcoal block">
                  {orders.length} Orders
                </span>
                <span className="text-[11px] text-stone-muted">
                  {orders.filter((o) => o.status === "paid" || o.status === "processing").length} pending dispatch
                </span>
              </div>

              <div className="bg-white p-6 border border-border rounded-sm shadow-subtle space-y-2">
                <span className="text-[10px] uppercase font-semibold tracking-widest text-stone-muted block">
                  Active Catalog Pieces
                </span>
                <span className="text-2xl sm:text-3xl font-semibold text-charcoal block">
                  {products.length} Designs
                </span>
                <span className="text-[11px] text-stone-muted">
                  100% verified timber joinery
                </span>
              </div>

              <div className="bg-white p-6 border border-border rounded-sm shadow-subtle space-y-2">
                <span className="text-[10px] uppercase font-semibold tracking-widest text-stone-muted block">
                  Atelier Review Score
                </span>
                <span className="text-2xl sm:text-3xl font-semibold text-charcoal flex items-center gap-2">
                  <span>{profile?.averageRating || 4.9}</span>
                  <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
                </span>
                <span className="text-[11px] text-stone-muted">Based on 234 completed deliveries</span>
              </div>
            </div>

            {/* Recent Orders Requiring Freight Dispatch */}
            <div className="bg-white border border-border p-6 rounded-sm shadow-subtle space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <h3 className="font-serif text-xl text-charcoal">Commissions Requiring Dispatch</h3>
                  <p className="text-xs text-stone-muted">Generate Bill of Lading (BOL) and schedule liftgate carrier pickup</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setActiveTab("orders")}>
                  View All Orders
                </Button>
              </div>

              <div className="divide-y divide-border/60">
                {orders.map((ord) => (
                  <div key={ord.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-charcoal">{ord.orderNumber}</span>
                        <Badge variant={ord.status === "delivered" ? "dark" : "terracotta"}>
                          {ord.status.replace(/_/g, " ")}
                        </Badge>
                      </div>
                      <p className="text-stone-muted">
                        Client: <strong className="text-charcoal">{ord.customerName}</strong> • Destination: {ord.shippingAddress.city}, {ord.shippingAddress.stateProvince}
                      </p>
                      <p className="text-[11px] text-stone-muted">
                        Tier: {ord.deliveryTier.replace(/_/g, " ")}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {ord.status !== "delivered" && ord.status !== "freight_dispatched" && (
                        <Button
                          variant="terracotta"
                          size="sm"
                          onClick={() => {
                            setDispatchingOrder(ord);
                            setTrackingNumberInput(`FRG-CEVA-${Math.floor(10000 + Math.random() * 90000)}`);
                          }}
                        >
                          <Truck className="h-3.5 w-3.5 mr-1" />
                          Assign Carrier & Dispatch
                        </Button>
                      )}
                      <span className="font-semibold text-charcoal text-sm">
                        {formatCurrency(ord.totalAmount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS TABLE */}
        {activeTab === "products" && (
          <div className="bg-white border border-border p-6 rounded-sm shadow-subtle space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <h3 className="font-serif text-xl text-charcoal">Atelier Catalog Archives</h3>
                <p className="text-xs text-stone-muted">Manage active pieces, photography, and approval status</p>
              </div>
              <Button
                variant="primary"
                size="sm"
                className="flex items-center gap-1.5"
                onClick={() => setActiveTab("add_product")}
              >
                <Plus className="h-4 w-4" />
                Add New Design Piece
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-wider text-stone-muted">
                    <th className="py-3 px-4">Piece</th>
                    <th className="py-3 px-4">Room & Category</th>
                    <th className="py-3 px-4">Base Price</th>
                    <th className="py-3 px-4">Variants / Finishes</th>
                    <th className="py-3 px-4">Approval</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {products.map((prod) => (
                    <tr key={prod.id} className="hover:bg-parchment/40">
                      <td className="py-3 px-4 flex items-center gap-3">
                        <img
                          src={prod.variants[0]?.images.hero}
                          alt=""
                          className="w-12 h-12 object-cover rounded-sm bg-parchment border border-border shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-charcoal">{prod.title}</p>
                          <p className="text-[11px] text-stone-muted">{prod.materials.primaryMaterial}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 capitalize">
                        {prod.roomCategory} • {prod.category}
                      </td>
                      <td className="py-3 px-4 font-semibold text-charcoal">
                        {formatCurrency(prod.basePrice)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          {prod.variants.map((v) => (
                            <span
                              key={v.id}
                              title={v.colorName}
                              style={{ backgroundColor: v.hexColor }}
                              className="w-3.5 h-3.5 rounded-full border border-black/20"
                            />
                          ))}
                          <span className="text-[11px] text-stone-muted ml-1">
                            ({prod.variants.length})
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={prod.isApproved ? "dark" : "terracotta"}>
                          {prod.isApproved ? "Live in Catalog" : "Pending Curator Approval"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setActiveTab("inventory");
                          }}
                        >
                          Manage Stock
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ADD NEW PIECE (SUBMISSION FORM) */}
        {activeTab === "add_product" && (
          <form
            onSubmit={handleCreateProduct}
            className="bg-white border border-border p-6 sm:p-10 rounded-sm shadow-subtle space-y-8 max-w-4xl mx-auto animate-in fade-in duration-200"
          >
            <div className="border-b border-border pb-4">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-terracotta">
                Artisan Commission Submission
              </span>
              <h3 className="font-serif text-2xl text-charcoal font-normal mt-1">
                List a New Architectural Furniture Piece
              </h3>
              <p className="text-xs text-stone-muted mt-1">
                Submitted pieces enter the Curatorial Review queue to verify photography standards, timber sustainability, and spatial dimensions.
              </p>
            </div>

            {/* General Specs */}
            <div className="space-y-4">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-charcoal">
                1. Narrative & Identity
              </h4>
              <Input
                label="Piece Title"
                placeholder="e.g. Ostra Sculptural Daybed"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />

              <Input
                label="Editorial Tagline"
                placeholder="e.g. Low-profile Japanese proportion in solid white oak"
                value={newTagline}
                onChange={(e) => setNewTagline(e.target.value)}
                required
              />

              <div>
                <label className="text-xs uppercase tracking-wider font-semibold text-charcoal block mb-1">
                  Description & Craftsmanship Narrative
                </label>
                <textarea
                  rows={4}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Detail the inspiration, mortise-and-tenon joinery, wood drying process..."
                  required
                  className="w-full rounded-sm border border-border bg-white px-3.5 py-2 text-sm text-charcoal focus:border-charcoal focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs uppercase tracking-wider font-semibold text-charcoal block mb-1">
                    Room Context
                  </label>
                  <select
                    value={newRoom}
                    onChange={(e) => setNewRoom(e.target.value as RoomCategory)}
                    className="w-full h-11 px-3 border border-border bg-white rounded-sm text-xs font-medium focus:border-charcoal focus:outline-none"
                  >
                    <option value="living">Living Room</option>
                    <option value="dining">Dining Room</option>
                    <option value="bedroom">Bedroom</option>
                    <option value="office">Home Office</option>
                    <option value="outdoor">Outdoor Terrace</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wider font-semibold text-charcoal block mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as FurnitureCategory)}
                    className="w-full h-11 px-3 border border-border bg-white rounded-sm text-xs font-medium focus:border-charcoal focus:outline-none"
                  >
                    <option value="sofas">Sofas & Sectionals</option>
                    <option value="chairs">Lounge Chairs</option>
                    <option value="tables">Tables</option>
                    <option value="storage">Storage & Credenzas</option>
                    <option value="beds">Platform Beds</option>
                    <option value="lighting">Lighting</option>
                  </select>
                </div>

                <Input
                  label="Base Price (USD $)"
                  type="number"
                  value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value))}
                  required
                />
              </div>
            </div>

            {/* Spatial Dimensions */}
            <div className="space-y-4 pt-6 border-t border-border">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-charcoal">
                2. Spatial Clearances & Dimensions (Inches & Lbs)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <Input
                  label="Width (in)"
                  type="number"
                  value={newWidth}
                  onChange={(e) => setNewWidth(Number(e.target.value))}
                  required
                />
                <Input
                  label="Depth (in)"
                  type="number"
                  value={newDepth}
                  onChange={(e) => setNewDepth(Number(e.target.value))}
                  required
                />
                <Input
                  label="Height (in)"
                  type="number"
                  value={newHeight}
                  onChange={(e) => setNewHeight(Number(e.target.value))}
                  required
                />
                <Input
                  label="Weight (lbs)"
                  type="number"
                  value={newWeight}
                  onChange={(e) => setNewWeight(Number(e.target.value))}
                  required
                />
                <Input
                  label="Min Door (in)"
                  type="number"
                  value={newDoorway}
                  onChange={(e) => setNewDoorway(Number(e.target.value))}
                  required
                />
              </div>
            </div>

            {/* Material & Photography */}
            <div className="space-y-4 pt-6 border-t border-border">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-charcoal">
                3. Primary Variant Finish & Studio Photography
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Wood Species"
                  value={newWood}
                  onChange={(e) => setNewWood(e.target.value)}
                  required
                />
                <Input
                  label="Finish / Color Name"
                  value={newColorName}
                  onChange={(e) => setNewColorName(e.target.value)}
                  required
                />
                <Input
                  label="Hex Color Swatch"
                  value={newHex}
                  onChange={(e) => setNewHex(e.target.value)}
                  required
                />
              </div>

              <Input
                label="High-Resolution Studio Photo URL"
                placeholder="https://images.unsplash.com/photo-..."
                value={newHeroUrl}
                onChange={(e) => setNewHeroUrl(e.target.value)}
                required
              />
            </div>

            <div className="flex gap-4 pt-4 border-t border-border">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setActiveTab("products")}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isSubmittingProduct}
                className="flex-1"
              >
                Submit Piece to Marketplace Curators
              </Button>
            </div>
          </form>
        )}

        {/* TAB 4: INVENTORY LEVELS */}
        {activeTab === "inventory" && (
          <div className="bg-white border border-border p-6 rounded-sm shadow-subtle space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="font-serif text-xl text-charcoal">Real-Time Workshop Stock</h3>
                <p className="text-xs text-stone-muted">
                  Atomically sync warehouse units to prevent overselling on flash drops
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-wider text-stone-muted">
                    <th className="py-3 px-4">Piece</th>
                    <th className="py-3 px-4">Variant SKU</th>
                    <th className="py-3 px-4">Finish</th>
                    <th className="py-3 px-4">Available Stock</th>
                    <th className="py-3 px-4">Checkout Reserved</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {products.flatMap((prod) =>
                    prod.variants.map((v) => (
                      <tr key={v.id} className="hover:bg-parchment/40">
                        <td className="py-3 px-4 font-semibold text-charcoal">
                          {prod.title}
                        </td>
                        <td className="py-3 px-4 font-mono text-stone-muted">{v.sku}</td>
                        <td className="py-3 px-4 flex items-center gap-2">
                          <span
                            style={{ backgroundColor: v.hexColor }}
                            className="w-3.5 h-3.5 rounded-full border border-black/20"
                          />
                          <span>{v.colorName}</span>
                        </td>
                        <td className="py-3 px-4">
                          {editingInventory?.variantId === v.id ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min={0}
                                value={editingInventory.stock}
                                onChange={(e) =>
                                  setEditingInventory({
                                    ...editingInventory,
                                    stock: Number(e.target.value),
                                  })
                                }
                                className="w-16 h-8 px-2 border border-charcoal text-xs rounded-sm"
                              />
                              <Button
                                size="sm"
                                onClick={() =>
                                  handleSaveInventory(
                                    prod.id,
                                    v.id,
                                    editingInventory.stock
                                  )
                                }
                              >
                                Save
                              </Button>
                            </div>
                          ) : (
                            <span
                              className={`font-semibold ${
                                v.stockQuantity <= 2 ? "text-amber-700" : "text-charcoal"
                              }`}
                            >
                              {v.stockQuantity} units
                              {v.stockQuantity <= 2 && (
                                <Badge variant="terracotta" className="ml-2">
                                  Low Stock
                                </Badge>
                              )}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-stone-muted">
                          {v.reservedQuantity} hold
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setEditingInventory({
                                productId: prod.id,
                                variantId: v.id,
                                stock: v.stockQuantity,
                              })
                            }
                          >
                            Update
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: ORDERS & FULFILLMENT */}
        {activeTab === "orders" && (
          <div className="bg-white border border-border p-6 rounded-sm shadow-subtle space-y-6">
            <div className="border-b border-border pb-4">
              <h3 className="font-serif text-xl text-charcoal">Commissions & Logistics</h3>
              <p className="text-xs text-stone-muted">All active client orders containing pieces from your workshop</p>
            </div>

            <div className="divide-y divide-border/60">
              {orders.map((ord) => (
                <div key={ord.id} className="py-6 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-sm text-charcoal">
                        {ord.orderNumber}
                      </span>
                      <Badge variant={ord.status === "delivered" ? "dark" : "terracotta"}>
                        {ord.status.replace(/_/g, " ")}
                      </Badge>
                    </div>
                    <span className="font-semibold text-charcoal text-sm">
                      Total Payout: {formatCurrency(ord.totalAmount * 0.85)} (85% Split)
                    </span>
                  </div>

                  <div className="text-xs text-stone-muted space-y-1">
                    <p>
                      Client: <strong className="text-charcoal">{ord.customerName}</strong> ({ord.customerEmail})
                    </p>
                    <p>
                      Delivery Destination: {ord.shippingAddress.streetAddress}, {ord.shippingAddress.city}, {ord.shippingAddress.stateProvince} {ord.shippingAddress.postalCode}
                    </p>
                    <p>
                      Service Level: <span className="capitalize font-medium text-charcoal">{ord.deliveryTier.replace(/_/g, " ")}</span>
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 pt-2">
                    {ord.status !== "delivered" && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setDispatchingOrder(ord);
                          setTrackingNumberInput(`FRG-CEVA-${Math.floor(10000 + Math.random() * 90000)}`);
                        }}
                      >
                        <Truck className="h-3.5 w-3.5 mr-1.5" />
                        Generate BOL & Mark Dispatched
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        window.print();
                      }}
                    >
                      <FileText className="h-3.5 w-3.5 mr-1.5" />
                      Print Packing Slip
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: REVENUE & PAYOUTS */}
        {activeTab === "revenue" && (
          <div className="bg-white border border-border p-6 sm:p-8 rounded-sm shadow-subtle space-y-8">
            <div className="border-b border-border pb-4">
              <h3 className="font-serif text-2xl text-charcoal font-normal">
                Stripe Connect Split Ledger
              </h3>
              <p className="text-xs text-stone-muted mt-1">
                FurniView handles customer collection, tax compliance, and automated 85% net settlement via Stripe Connect.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
              <div className="bg-parchment p-6 rounded-sm border border-border space-y-2">
                <span className="text-[10px] uppercase font-semibold text-stone-muted">
                  Gross Sales
                </span>
                <span className="text-2xl font-semibold text-charcoal block">
                  {formatCurrency(totalSellerSales || 418500)}
                </span>
                <span className="text-stone-muted">Total customer payments</span>
              </div>

              <div className="bg-parchment p-6 rounded-sm border border-border space-y-2">
                <span className="text-[10px] uppercase font-semibold text-stone-muted">
                  Platform Commission (15%)
                </span>
                <span className="text-2xl font-semibold text-terracotta block">
                  -{formatCurrency((totalSellerSales || 418500) * 0.15)}
                </span>
                <span className="text-stone-muted">Includes White-Glove coordination & escrow</span>
              </div>

              <div className="bg-parchment p-6 rounded-sm border border-border space-y-2">
                <span className="text-[10px] uppercase font-semibold text-stone-muted">
                  Net Workshop Payout (85%)
                </span>
                <span className="text-2xl font-semibold text-emerald-800 block">
                  {formatCurrency((totalSellerSales || 418500) * 0.85)}
                </span>
                <span className="text-emerald-800 font-medium">Stripe Status: Active (Weekly direct deposit)</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: STORE PROFILE */}
        {activeTab === "profile" && (
          <div className="bg-white border border-border p-6 sm:p-8 rounded-sm shadow-subtle space-y-6 max-w-2xl">
            <div className="border-b border-border pb-4">
              <h3 className="font-serif text-xl text-charcoal">Atelier Credentials & Public Story</h3>
              <p className="text-xs text-stone-muted">Presented on every public product page</p>
            </div>

            <div className="space-y-4 text-xs">
              <Input label="Workshop Business Name" defaultValue={profile?.businessName} />
              <Input label="Workshop Location" defaultValue={profile?.workshopLocation} />
              <div>
                <label className="text-xs uppercase tracking-wider font-semibold text-charcoal block mb-1">
                  Artisan Philosophy
                </label>
                <textarea
                  rows={4}
                  defaultValue={profile?.artisanStory}
                  className="w-full rounded-sm border border-border p-3 text-xs bg-white focus:border-charcoal focus:outline-none"
                />
              </div>
              <Button variant="primary" size="md">
                Save Atelier Changes
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Dispatch Modal */}
      {dispatchingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-sm">
          <div className="bg-white border border-border max-w-md w-full p-6 rounded-sm space-y-6 shadow-dropdown">
            <h4 className="font-serif text-xl text-charcoal">
              Dispatch Freight Carrier
            </h4>
            <div className="space-y-4 text-xs">
              <p className="text-stone-muted">
                Order Reference: <strong className="text-charcoal">{dispatchingOrder.orderNumber}</strong>
              </p>
              <Input
                label="Bill of Lading / Carrier Tracking Code"
                value={trackingNumberInput}
                onChange={(e) => setTrackingNumberInput(e.target.value)}
                required
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                size="md"
                onClick={() => setDispatchingOrder(null)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                className="flex-1"
                onClick={handleDispatchOrder}
              >
                Confirm Dispatch
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
