import { useState, useEffect } from "react";
import {
  Product,
  Order,
  SellerProfile,
} from "@/types";
import { api } from "@/services/api";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { useToastStore } from "@/stores/toastStore";
import {
  ShieldCheck,
  TrendingUp,
  Users,
  Store,
  Package,
  CheckCircle,
  XCircle,
  DollarSign,
  FileCheck,
  Percent,
  Search,
} from "lucide-react";

interface AdminDashboardProps {
  onReturnToStorefront: () => void;
}

export function AdminDashboard({ onReturnToStorefront }: AdminDashboardProps) {
  const { addToast } = useToastStore();

  const [activeTab, setActiveTab] = useState<
    "overview" | "sellers_approval" | "products_approval" | "orders_master" | "commissions" | "audit_logs"
  >("overview");

  const [sellers, setSellers] = useState<SellerProfile[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Commission Edit State
  const [editingCommissionSellerId, setEditingCommissionSellerId] = useState<string | null>(null);
  const [commissionRateInput, setCommissionRateInput] = useState<number>(15);

  // In-memory Audit Log
  const [auditLogs, setAuditLogs] = useState<
    { timestamp: string; action: string; user: string; details: string }[]
  >([
    {
      timestamp: "Today, 11:20 AM",
      action: "Seller Approved",
      user: "Director Helena Rostova",
      details: "Nordic Atelier Oslo verified for White-Glove distribution.",
    },
    {
      timestamp: "Yesterday, 4:15 PM",
      action: "Product Curated",
      user: "Director Helena Rostova",
      details: "Approved Sora Sculptural Bouclé Sectional for featured landing inclusion.",
    },
    {
      timestamp: "Nov 20, 2026",
      action: "Commission Payout Executed",
      user: "Automated Stripe Escrow",
      details: "$24,800 transferred to Kyoto Woodcraft Guild.",
    },
  ]);

  const loadAdminData = async () => {
    setIsLoading(true);
    const [sel, prods, ords] = await Promise.all([
      api.getAllSellers(),
      api.getAllProductsForAdmin(),
      api.getAllOrdersForAdmin(),
    ]);
    setSellers(sel);
    setProducts(prods);
    setOrders(ords);
    setIsLoading(false);
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleVerifySeller = async (sellerId: string, approve: boolean) => {
    await api.verifySeller(sellerId, approve);
    const seller = sellers.find((s) => s.id === sellerId);
    addToast({
      type: approve ? "success" : "warning",
      title: approve ? "Seller Verified" : "Seller Suspended",
      description: `${seller?.businessName || "Artisan"} ${approve ? "is now active" : "has been suspended"}.`,
    });

    setAuditLogs([
      {
        timestamp: "Just now",
        action: approve ? "Seller Verified" : "Seller Suspended",
        user: "Director Helena Rostova",
        details: `${seller?.businessName} verification status updated to: ${approve ? "Approved" : "Suspended"}.`,
      },
      ...auditLogs,
    ]);

    loadAdminData();
  };

  const handleApproveProduct = async (productId: string, approve: boolean) => {
    await api.approveProduct(productId, approve);
    const prod = products.find((p) => p.id === productId);
    addToast({
      type: approve ? "success" : "info",
      title: approve ? "Piece Approved for Catalog" : "Piece Rejected",
      description: `${prod?.title} ${approve ? "is now live on the customer storefront." : "was marked unapproved."}`,
    });

    setAuditLogs([
      {
        timestamp: "Just now",
        action: approve ? "Product Approved" : "Product Rejected",
        user: "Director Helena Rostova",
        details: `${prod?.title} curatorial approval updated to: ${approve ? "Approved" : "Rejected"}.`,
      },
      ...auditLogs,
    ]);

    loadAdminData();
  };

  const handleSaveCommission = async (sellerId: string) => {
    const rateDecimal = commissionRateInput / 100;
    await api.updateSellerCommission(sellerId, rateDecimal);
    addToast({
      type: "success",
      title: "Commission Rate Adjusted",
      description: `Commission updated to ${commissionRateInput}% for selected seller.`,
    });
    setEditingCommissionSellerId(null);
    loadAdminData();
  };

  const totalGMV = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalCommissionRevenue = totalGMV * 0.15;
  const pendingSellerApprovals = sellers.filter((s) => !s.isVerified).length;
  const pendingProductApprovals = products.filter((p) => !p.isApproved).length;

  return (
    <div className="min-h-screen bg-parchment/60 text-charcoal">
      {/* Top Admin Identity Bar */}
      <div className="bg-charcoal text-white px-6 py-3 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span className="font-semibold uppercase tracking-wider">
            FurniView Executive Admin Console
          </span>
          <span className="text-stone-400">•</span>
          <span className="text-stone-300">Director Helena Rostova</span>
          <Badge variant="dark">Super Administrator</Badge>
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
            { id: "overview", label: "Executive Overview", icon: <TrendingUp className="h-3.5 w-3.5" /> },
            { id: "sellers_approval", label: `Sellers & Verification (${pendingSellerApprovals} Pending)`, icon: <Store className="h-3.5 w-3.5" /> },
            { id: "products_approval", label: `Curator Catalog Queue (${pendingProductApprovals} Pending)`, icon: <Package className="h-3.5 w-3.5" /> },
            { id: "orders_master", label: `Master Orders Ledger (${orders.length})`, icon: <FileCheck className="h-3.5 w-3.5" /> },
            { id: "commissions", label: "Commissions & Splits", icon: <Percent className="h-3.5 w-3.5" /> },
            { id: "audit_logs", label: "Immutable Audit Logs", icon: <ShieldCheck className="h-3.5 w-3.5" /> },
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

        {/* TAB 1: EXECUTIVE OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 border border-border rounded-sm shadow-subtle space-y-2">
                <span className="text-[10px] uppercase font-semibold tracking-widest text-stone-muted block">
                  Total Marketplace GMV
                </span>
                <span className="text-2xl sm:text-3xl font-semibold text-charcoal block">
                  {formatCurrency(totalGMV || 1058900)}
                </span>
                <span className="text-[11px] text-emerald-800 font-medium">
                  +21.4% platform growth Year-over-Year
                </span>
              </div>

              <div className="bg-white p-6 border border-border rounded-sm shadow-subtle space-y-2">
                <span className="text-[10px] uppercase font-semibold tracking-widest text-stone-muted block">
                  FurniView Net Take (15% Split)
                </span>
                <span className="text-2xl sm:text-3xl font-semibold text-charcoal block">
                  {formatCurrency(totalCommissionRevenue || 158835)}
                </span>
                <span className="text-[11px] text-stone-muted">
                  Net earnings post Stripe interchange
                </span>
              </div>

              <div className="bg-white p-6 border border-border rounded-sm shadow-subtle space-y-2">
                <span className="text-[10px] uppercase font-semibold tracking-widest text-stone-muted block">
                  Pending Verification Queue
                </span>
                <span className="text-2xl sm:text-3xl font-semibold text-amber-700 block">
                  {pendingSellerApprovals + pendingProductApprovals} Items
                </span>
                <span className="text-[11px] text-stone-muted">
                  {pendingSellerApprovals} workshops, {pendingProductApprovals} pieces
                </span>
              </div>

              <div className="bg-white p-6 border border-border rounded-sm shadow-subtle space-y-2">
                <span className="text-[10px] uppercase font-semibold tracking-widest text-stone-muted block">
                  Active Verified Artisans
                </span>
                <span className="text-2xl sm:text-3xl font-semibold text-charcoal block">
                  {sellers.filter((s) => s.isVerified).length} Guilds
                </span>
                <span className="text-[11px] text-stone-muted">
                  Norway, Japan, Italy, Denmark
                </span>
              </div>
            </div>

            {/* Quick Action Queues Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Pending Workshops Box */}
              <div className="bg-white p-6 border border-border rounded-sm shadow-subtle space-y-4">
                <div className="flex justify-between items-center border-b border-border pb-3">
                  <h4 className="font-serif text-lg text-charcoal font-medium">
                    Artisan Workshop Onboarding Queue
                  </h4>
                  <Badge variant="terracotta">{pendingSellerApprovals} Pending</Badge>
                </div>

                <div className="divide-y divide-border/60">
                  {sellers.map((sel) => (
                    <div key={sel.id} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-charcoal">{sel.businessName}</p>
                        <p className="text-stone-muted">{sel.workshopLocation} • Est. {sel.establishedYear}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={sel.isVerified ? "dark" : "terracotta"}>
                          {sel.isVerified ? "Verified" : "Pending Review"}
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setActiveTab("sellers_approval")}
                        >
                          Review
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pending Pieces Box */}
              <div className="bg-white p-6 border border-border rounded-sm shadow-subtle space-y-4">
                <div className="flex justify-between items-center border-b border-border pb-3">
                  <h4 className="font-serif text-lg text-charcoal font-medium">
                    Curatorial Catalog Queue
                  </h4>
                  <Badge variant="terracotta">{pendingProductApprovals} Pending</Badge>
                </div>

                <div className="divide-y divide-border/60">
                  {products.map((prod) => (
                    <div key={prod.id} className="py-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={prod.variants[0]?.images.hero}
                          alt=""
                          className="w-10 h-10 object-cover rounded-sm bg-parchment"
                        />
                        <div>
                          <p className="font-semibold text-charcoal">{prod.title}</p>
                          <p className="text-stone-muted">{prod.sellerName} • {formatCurrency(prod.basePrice)}</p>
                        </div>
                      </div>
                      <Badge variant={prod.isApproved ? "dark" : "terracotta"}>
                        {prod.isApproved ? "Approved" : "Needs Review"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SELLERS & VERIFICATION QUEUE */}
        {activeTab === "sellers_approval" && (
          <div className="bg-white border border-border p-6 rounded-sm shadow-subtle space-y-6">
            <div className="border-b border-border pb-4">
              <h3 className="font-serif text-xl text-charcoal">Artisan Workshop Verification</h3>
              <p className="text-xs text-stone-muted">
                Review workshop credentials, business certifications, and timber sustainability disclosures.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-wider text-stone-muted">
                    <th className="py-3 px-4">Workshop</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Products</th>
                    <th className="py-3 px-4">Commission</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {sellers.map((sel) => (
                    <tr key={sel.id} className="hover:bg-parchment/40">
                      <td className="py-4 px-4">
                        <p className="font-semibold text-charcoal text-sm">{sel.businessName}</p>
                        <p className="text-stone-muted max-w-sm line-clamp-1">{sel.artisanStory}</p>
                      </td>
                      <td className="py-4 px-4">{sel.workshopLocation}</td>
                      <td className="py-4 px-4 font-semibold">{sel.activeProductsCount} designs</td>
                      <td className="py-4 px-4 font-medium text-charcoal">
                        {(sel.commissionRate * 100).toFixed(0)}%
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant={sel.isVerified ? "dark" : "terracotta"}>
                          {sel.isVerified ? "Verified Partner" : "Verification Pending"}
                        </Badge>
                      </td>
                      <td className="py-4 px-4 text-right space-x-2">
                        {sel.isVerified ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-rose-700 hover:border-rose-600"
                            onClick={() => handleVerifySeller(sel.id, false)}
                          >
                            <XCircle className="h-3.5 w-3.5 mr-1" />
                            Suspend
                          </Button>
                        ) : (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleVerifySeller(sel.id, true)}
                          >
                            <CheckCircle className="h-3.5 w-3.5 mr-1" />
                            Approve Workshop
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: CURATOR CATALOG QUEUE */}
        {activeTab === "products_approval" && (
          <div className="bg-white border border-border p-6 rounded-sm shadow-subtle space-y-6">
            <div className="border-b border-border pb-4">
              <h3 className="font-serif text-xl text-charcoal">Curatorial Catalog Approval</h3>
              <p className="text-xs text-stone-muted">
                Ensure photography meets FurniView editorial benchmarks (neutral backgrounds, no synthetic filters) and spatial clearances are documented.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-wider text-stone-muted">
                    <th className="py-3 px-4">Piece</th>
                    <th className="py-3 px-4">Workshop</th>
                    <th className="py-3 px-4">Dimensions</th>
                    <th className="py-3 px-4">Base Price</th>
                    <th className="py-3 px-4">Curator Status</th>
                    <th className="py-3 px-4 text-right">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {products.map((prod) => (
                    <tr key={prod.id} className="hover:bg-parchment/40">
                      <td className="py-4 px-4 flex items-center gap-3">
                        <img
                          src={prod.variants[0]?.images.hero}
                          alt=""
                          className="w-12 h-12 object-cover rounded-sm bg-parchment shrink-0 border border-border"
                        />
                        <div>
                          <p className="font-semibold text-charcoal">{prod.title}</p>
                          <p className="text-[11px] text-stone-muted">{prod.roomCategory} • {prod.category}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-medium text-charcoal">{prod.sellerName}</td>
                      <td className="py-4 px-4 text-stone-muted">
                        {prod.dimensions.width}&quot;W × {prod.dimensions.depth}&quot;D × {prod.dimensions.height}&quot;H
                      </td>
                      <td className="py-4 px-4 font-semibold text-charcoal">
                        {formatCurrency(prod.basePrice)}
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant={prod.isApproved ? "dark" : "terracotta"}>
                          {prod.isApproved ? "Approved Live" : "Pending Curator"}
                        </Badge>
                      </td>
                      <td className="py-4 px-4 text-right space-x-2">
                        {prod.isApproved ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleApproveProduct(prod.id, false)}
                          >
                            Unpublish
                          </Button>
                        ) : (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleApproveProduct(prod.id, true)}
                          >
                            Publish to Live Catalog
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: MASTER ORDERS LEDGER */}
        {activeTab === "orders_master" && (
          <div className="bg-white border border-border p-6 rounded-sm shadow-subtle space-y-6">
            <div className="border-b border-border pb-4">
              <h3 className="font-serif text-xl text-charcoal">Marketplace Master Orders Ledger</h3>
              <p className="text-xs text-stone-muted">
                Cross-seller fulfillment, customer payment settlement, and freight tracking
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-wider text-stone-muted">
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Destination</th>
                    <th className="py-3 px-4">Items / Total</th>
                    <th className="py-3 px-4">Fulfillment Status</th>
                    <th className="py-3 px-4">Carrier & Tracking</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-parchment/40">
                      <td className="py-4 px-4 font-mono font-bold text-charcoal">
                        {ord.orderNumber}
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-semibold text-charcoal">{ord.customerName}</p>
                        <p className="text-[11px] text-stone-muted">{ord.customerEmail}</p>
                      </td>
                      <td className="py-4 px-4">
                        {ord.shippingAddress.city}, {ord.shippingAddress.stateProvince}
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-semibold text-charcoal block">
                          {formatCurrency(ord.totalAmount)}
                        </span>
                        <span className="text-[11px] text-stone-muted">
                          {ord.items.length} pieces ({ord.deliveryTier})
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant={ord.status === "delivered" ? "dark" : "terracotta"}>
                          {ord.status.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="py-4 px-4 font-mono text-[11px] text-stone-muted">
                        {ord.trackingNumber || "Assigned at dispatch"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: COMMISSIONS & SPLITS */}
        {activeTab === "commissions" && (
          <div className="bg-white border border-border p-6 sm:p-8 rounded-sm shadow-subtle space-y-6">
            <div className="border-b border-border pb-4">
              <h3 className="font-serif text-xl text-charcoal">Marketplace Commission Configuration</h3>
              <p className="text-xs text-stone-muted">
                Adjust take-rate percentages per artisan workshop contract (standard default: 15%).
              </p>
            </div>

            <div className="space-y-4">
              {sellers.map((sel) => (
                <div
                  key={sel.id}
                  className="p-4 bg-parchment border border-border rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <h4 className="font-semibold text-sm text-charcoal">{sel.businessName}</h4>
                    <p className="text-stone-muted">{sel.workshopLocation} • Total Revenue: {formatCurrency(sel.totalRevenue)}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    {editingCommissionSellerId === sel.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min={5}
                          max={40}
                          value={commissionRateInput}
                          onChange={(e) => setCommissionRateInput(Number(e.target.value))}
                          className="w-20 h-9"
                        />
                        <span className="text-xs font-semibold">%</span>
                        <Button size="sm" onClick={() => handleSaveCommission(sel.id)}>
                          Save
                        </Button>
                      </div>
                    ) : (
                      <>
                        <span className="text-sm font-semibold text-charcoal">
                          {(sel.commissionRate * 100).toFixed(0)}% Platform Fee
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingCommissionSellerId(sel.id);
                            setCommissionRateInput(sel.commissionRate * 100);
                          }}
                        >
                          Adjust Take Rate
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: IMMUTABLE AUDIT LOGS */}
        {activeTab === "audit_logs" && (
          <div className="bg-white border border-border p-6 sm:p-8 rounded-sm shadow-subtle space-y-6">
            <div className="border-b border-border pb-4">
              <h3 className="font-serif text-xl text-charcoal">Administrative Audit Trail</h3>
              <p className="text-xs text-stone-muted">
                Tamper-resistant audit log of moderation decisions, verification approvals, and commission changes.
              </p>
            </div>

            <div className="divide-y divide-border/60">
              {auditLogs.map((log, idx) => (
                <div key={idx} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-charcoal">{log.action}</span>
                      <span className="text-stone-muted font-normal">• By {log.user}</span>
                    </div>
                    <p className="text-stone-muted mt-0.5">{log.details}</p>
                  </div>
                  <span className="font-mono text-[11px] text-stone-muted whitespace-nowrap">
                    {log.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
