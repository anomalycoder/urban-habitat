import React, { useState, useEffect } from "react";
import { Plus, Trash2, MapPin, ShieldCheck, LogOut, CheckCircle2 } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useToastStore } from "@/stores/toastStore";
import { api, ApiError } from "@/services/api";
import { AddressRecord, Order, Product } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { WishlistPage } from "@/features/wishlist/WishlistPage";
import { AccountHeader } from "./AccountHeader";
import { AccountNavigation, AccountTab } from "./AccountNavigation";
import { OrderCard } from "./OrderCard";
import { ShipmentTimeline } from "./ShipmentTimeline";

interface CustomerAccountViewProps {
  initialTab?: AccountTab;
  onNavigateProduct: (product: Product) => void;
  onExploreCatalog: () => void;
  onSignedOut: () => void;
}

export function CustomerAccountView({
  initialTab = "orders",
  onNavigateProduct,
  onExploreCatalog,
  onSignedOut,
}: CustomerAccountViewProps) {
  const { currentUser, setUser, logout } = useAuthStore();
  const { items: wishlistItems } = useWishlistStore();
  const { addToast } = useToastStore();

  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [addresses, setAddresses] = useState<AddressRecord[]>([]);
  const [isAddingAddress, setIsAddingAddress] = useState(false);

  // Modals for tracking / confirmation dialogs
  const [selectedTrackingOrder, setSelectedTrackingOrder] = useState<Order | null>(null);
  const [confirmCancelOrder, setConfirmCancelOrder] = useState<Order | null>(null);
  const [confirmReturnOrder, setConfirmReturnOrder] = useState<Order | null>(null);
  const [isProcessingOrderAction, setIsProcessingOrderAction] = useState(false);

  // Address form state
  const [addrForm, setAddrForm] = useState({
    firstName: currentUser?.fullName.split(" ")[0] || "",
    lastName: currentUser?.fullName.split(" ").slice(1).join(" ") || "",
    phone: currentUser?.phone || "",
    streetAddress: "",
    apartmentSuite: "",
    city: "",
    stateProvince: "",
    postalCode: "",
    country: "United States",
    hasFreightElevator: true,
    hasStairs: false,
  });

  // Profile form state
  const [profileName, setProfileName] = useState(currentUser?.fullName || "");
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || "");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Security password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!currentUser) return;
    setProfileName(currentUser.fullName);
    setProfilePhone(currentUser.phone || "");

    let isMounted = true;
    setIsLoadingOrders(true);
    Promise.all([api.getMyOrders(), api.getAddresses()]).then(([ordList, addrList]) => {
      if (!isMounted) return;
      setOrders(ordList);
      setAddresses(addrList);
      setIsLoadingOrders(false);
    });

    return () => {
      isMounted = false;
    };
  }, [currentUser?.id]);

  if (!currentUser) return null;

  const handleConfirmCancelOrder = async () => {
    if (!confirmCancelOrder) return;
    setIsProcessingOrderAction(true);
    try {
      const updated = await api.cancelOrder(
        confirmCancelOrder.id,
        "Cancelled by customer from account order history."
      );
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      addToast({
        type: "info",
        title: "Order Cancelled",
        description: `${updated.orderNumber} has been cancelled and stock restored.`,
      });
      setConfirmCancelOrder(null);
    } catch (err) {
      addToast({
        type: "error",
        title: "Unable to Cancel Order",
        description: err instanceof ApiError ? err.message : "Please try again.",
      });
    } finally {
      setIsProcessingOrderAction(false);
    }
  };

  const handleConfirmReturnOrder = async () => {
    if (!confirmReturnOrder) return;
    setIsProcessingOrderAction(true);
    try {
      const updated = await api.requestOrderReturn(
        confirmReturnOrder.id,
        "Customer initiated return request."
      );
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      addToast({
        type: "success",
        title: "Return Requested",
        description: `Freight pickup request created for ${updated.orderNumber}.`,
      });
      setConfirmReturnOrder(null);
    } catch (err) {
      addToast({
        type: "error",
        title: "Unable to Request Return",
        description: err instanceof ApiError ? err.message : "Please try again.",
      });
    } finally {
      setIsProcessingOrderAction(false);
    }
  };

  const handleDownloadInvoice = async (order: Order) => {
    try {
      const invoice = await api.getOrderInvoice(order.id);
      const blob = new Blob([JSON.stringify(invoice, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${invoice.invoiceNumber || order.orderNumber}.json`;
      a.click();
      URL.revokeObjectURL(url);
      addToast({
        type: "success",
        title: "Invoice Downloaded",
        description: `${order.orderNumber} invoice saved.`,
      });
    } catch (err) {
      addToast({
        type: "error",
        title: "Invoice Unavailable",
        description: err instanceof ApiError ? err.message : "Unable to generate invoice.",
      });
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await api.createAddress({
        ...addrForm,
        isDefault: addresses.length === 0,
      });
      setAddresses((prev) => [
        ...prev,
        {
          ...addrForm,
          id: created.id,
        },
      ]);
      setIsAddingAddress(false);
      setAddrForm({
        ...addrForm,
        streetAddress: "",
        apartmentSuite: "",
        city: "",
        stateProvince: "",
        postalCode: "",
      });
      addToast({
        type: "success",
        title: "Address Saved",
        description: "Delivery destination added to your account.",
      });
    } catch (err) {
      addToast({
        type: "error",
        title: "Unable to Save Address",
        description: err instanceof ApiError ? err.message : "Check required fields.",
      });
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await api.deleteAddress(id);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      addToast({
        type: "info",
        title: "Address Removed",
      });
    } catch {
      addToast({
        type: "error",
        title: "Unable to Remove Address",
      });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const updated = await api.updateMe({
        fullName: profileName.trim(),
        phone: profilePhone.trim(),
      });
      setUser(updated);
      addToast({
        type: "success",
        title: "Profile Updated",
        description: "Your account details have been saved.",
      });
    } catch (err) {
      addToast({
        type: "error",
        title: "Update Failed",
        description: err instanceof ApiError ? err.message : "Please try again.",
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleVerifyEmail = async () => {
    try {
      const res = await api.verifyEmail();
      setUser(res.user);
      addToast({
        type: "success",
        title: "Email Verified",
        description: "Your email address is now confirmed.",
      });
    } catch {
      addToast({
        type: "error",
        title: "Verification Failed",
      });
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      addToast({
        type: "error",
        title: "Weak Password",
        description: "New password must be at least 8 characters.",
      });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      addToast({
        type: "error",
        title: "Password Mismatch",
        description: "New passwords do not match.",
      });
      return;
    }
    setIsChangingPassword(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      addToast({
        type: "success",
        title: "Password Updated",
        description: "Your security credentials have been updated.",
      });
    } catch (err) {
      addToast({
        type: "error",
        title: "Unable to Update Password",
        description: err instanceof ApiError ? err.message : "Verify current password.",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <AccountHeader
        user={currentUser}
        ordersCount={orders.length}
        wishlistCount={wishlistItems.length}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-3">
          <AccountNavigation
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            ordersCount={orders.length}
            wishlistCount={wishlistItems.length}
          />
        </div>

        <div className="lg:col-span-9 min-w-0">
          {/* ORDERS & TRACKING */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              <div className="border-b border-border pb-3">
                <h2 className="font-serif text-xl sm:text-2xl text-charcoal font-normal">
                  Orders &amp; Freight Tracking
                </h2>
                <p className="text-xs text-stone-muted mt-0.5 font-body">
                  Monitor delivery milestones, download invoices, or manage active commissions.
                </p>
              </div>

              {isLoadingOrders ? (
                <div className="py-12 text-center text-xs text-stone-muted">
                  Loading your order history...
                </div>
              ) : orders.length === 0 ? (
                <EmptyState
                  title="No Orders Placed Yet"
                  description="When you commission furniture from our studios, your orders and delivery progress will appear here."
                  actionLabel="Explore Furniture"
                  onAction={onExploreCatalog}
                />
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <OrderCard
                      key={ord.id}
                      order={ord}
                      onTrack={setSelectedTrackingOrder}
                      onRequestCancel={setConfirmCancelOrder}
                      onRequestReturn={setConfirmReturnOrder}
                      onDownloadInvoice={handleDownloadInvoice}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* WISHLIST */}
          {activeTab === "wishlist" && (
            <WishlistPage
              embedded
              onNavigateProduct={onNavigateProduct}
              onExploreCatalog={onExploreCatalog}
            />
          )}

          {/* DELIVERY ADDRESSES */}
          {activeTab === "addresses" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl text-charcoal font-normal">
                    Delivery Addresses
                  </h2>
                  <p className="text-xs text-stone-muted mt-0.5 font-body">
                    Manage freight destinations and doorway/elevator notes.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddingAddress(!isAddingAddress)}
                  className="gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{isAddingAddress ? "Cancel" : "Add Address"}</span>
                </Button>
              </div>

              {isAddingAddress && (
                <form
                  onSubmit={handleAddAddress}
                  className="bg-white border border-border p-6 rounded-sm space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="First Name"
                      value={addrForm.firstName}
                      onChange={(e) => setAddrForm({ ...addrForm, firstName: e.target.value })}
                      required
                    />
                    <Input
                      label="Last Name"
                      value={addrForm.lastName}
                      onChange={(e) => setAddrForm({ ...addrForm, lastName: e.target.value })}
                      required
                    />
                  </div>
                  <Input
                    label="Phone"
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                    required
                  />
                  <Input
                    label="Street Address"
                    value={addrForm.streetAddress}
                    onChange={(e) => setAddrForm({ ...addrForm, streetAddress: e.target.value })}
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Input
                      label="City"
                      value={addrForm.city}
                      onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                      required
                    />
                    <Input
                      label="State"
                      value={addrForm.stateProvince}
                      onChange={(e) => setAddrForm({ ...addrForm, stateProvince: e.target.value })}
                      required
                    />
                    <Input
                      label="Postal Code"
                      value={addrForm.postalCode}
                      onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                      required
                    />
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-charcoal pt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addrForm.hasFreightElevator}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, hasFreightElevator: e.target.checked })
                        }
                        className="accent-charcoal"
                      />
                      <span>Freight elevator available</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addrForm.hasStairs}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, hasStairs: e.target.checked })
                        }
                        className="accent-charcoal"
                      />
                      <span>2+ flights of stairs</span>
                    </label>
                  </div>
                  <Button type="submit" variant="primary" size="md">
                    Save Delivery Address
                  </Button>
                </form>
              )}

              {addresses.length === 0 ? (
                <EmptyState
                  icon={<MapPin className="h-8 w-8 text-warm-stone stroke-[1.5]" />}
                  title="No Saved Delivery Addresses"
                  description="Add a shipping destination with freight access notes for faster checkout."
                  actionLabel="Add Address"
                  onAction={() => setIsAddingAddress(true)}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="bg-white border border-border p-5 rounded-sm space-y-2.5 flex flex-col justify-between"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm text-charcoal">
                            {addr.firstName} {addr.lastName}
                          </span>
                          {addr.isDefault && (
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 bg-parchment border border-border text-charcoal font-medium rounded-sm">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-stone-muted">
                          {addr.streetAddress}
                          {addr.apartmentSuite ? `, ${addr.apartmentSuite}` : ""}
                        </p>
                        <p className="text-stone-muted">
                          {addr.city}, {addr.stateProvince} {addr.postalCode}
                        </p>
                        <p className="text-stone-muted">{addr.phone}</p>
                      </div>

                      <div className="pt-3 border-t border-border/60 flex items-center justify-between text-[11px] text-stone-muted">
                        <span>
                          {addr.hasFreightElevator
                            ? "Freight elevator available"
                            : addr.hasStairs
                            ? "Stair carry noted"
                            : "Standard ground access"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          aria-label={`Delete address ${addr.streetAddress}`}
                          className="text-stone-muted hover:text-rose-700 p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ACCOUNT DETAILS */}
          {activeTab === "profile" && (
            <div className="bg-white border border-border p-6 sm:p-8 rounded-sm space-y-6">
              <div className="border-b border-border pb-4">
                <h2 className="font-serif text-xl sm:text-2xl text-charcoal font-normal">
                  Account Details
                </h2>
                <p className="text-xs text-stone-muted mt-0.5 font-body">
                  Update your contact details and verify your email address.
                </p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
                <Input
                  label="Full Name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  required
                />

                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider font-medium text-charcoal/80 block">
                    Email Address
                  </label>
                  <div className="flex items-center justify-between gap-3 h-11 px-3.5 rounded-sm border border-border bg-parchment text-sm text-charcoal">
                    <span className="truncate">{currentUser.email}</span>
                    {currentUser.isVerified ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-800 font-medium shrink-0">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleVerifyEmail}
                        className="text-[11px] text-terracotta-dark font-medium underline shrink-0"
                      >
                        Verify Email
                      </button>
                    )}
                  </div>
                </div>

                <Input
                  label="Phone Number"
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                />

                <Button type="submit" variant="primary" size="md" isLoading={isSavingProfile}>
                  Save Changes
                </Button>
              </form>
            </div>
          )}

          {/* SECURITY SETTINGS */}
          {activeTab === "security" && (
            <div className="space-y-6">
              <div className="bg-white border border-border p-6 sm:p-8 rounded-sm space-y-6">
                <div className="flex items-center gap-2.5 border-b border-border pb-4">
                  <ShieldCheck className="h-5 w-5 text-charcoal stroke-[1.5]" />
                  <div>
                    <h2 className="font-serif text-xl sm:text-2xl text-charcoal font-normal">
                      Security Settings
                    </h2>
                    <p className="text-xs text-stone-muted font-body">
                      Update your password or sign out of your current session.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                  <Input
                    label="Current Password"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                  <Input
                    label="New Password"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <Input
                    label="Confirm New Password"
                    type="password"
                    autoComplete="new-password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    required
                  />

                  <Button type="submit" variant="primary" size="md" isLoading={isChangingPassword}>
                    Update Password
                  </Button>
                </form>

                <div className="pt-6 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-stone-muted font-body">
                    <p className="font-medium text-charcoal">Current Session</p>
                    <p>Signed in via HttpOnly cookie session as {currentUser.email}</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await logout();
                      onSignedOut();
                    }}
                    className="gap-1.5 text-rose-700 border-rose-200 hover:bg-rose-50"
                  >
                    <LogOut className="h-3.5 w-3.5 stroke-[1.5]" />
                    <span>Sign Out</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Shipment Progress Modal */}
      <Modal
        isOpen={!!selectedTrackingOrder}
        onClose={() => setSelectedTrackingOrder(null)}
        title={
          selectedTrackingOrder
            ? `Shipment Progress • ${selectedTrackingOrder.orderNumber}`
            : ""
        }
        maxWidth="md"
      >
        {selectedTrackingOrder && (
          <div className="space-y-5">
            <div className="p-4 bg-parchment rounded-sm border border-border text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-stone-muted">Carrier</span>
                <span className="font-medium text-charcoal">
                  {selectedTrackingOrder.freightCarrier || "Freight Carrier"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-muted">Tracking Number</span>
                <span className="font-mono text-charcoal">
                  {selectedTrackingOrder.trackingNumber || "Assigned at dispatch"}
                </span>
              </div>
              {selectedTrackingOrder.deliveryAppointmentWindow && (
                <div className="flex justify-between">
                  <span className="text-stone-muted">Estimated Window</span>
                  <span className="text-charcoal font-medium">
                    {selectedTrackingOrder.deliveryAppointmentWindow}
                  </span>
                </div>
              )}
            </div>

            <ShipmentTimeline
              status={selectedTrackingOrder.status}
              carrier={selectedTrackingOrder.freightCarrier}
            />
          </div>
        )}
      </Modal>

      {/* Cancel Order Confirmation Modal */}
      <Modal
        isOpen={!!confirmCancelOrder}
        onClose={() => setConfirmCancelOrder(null)}
        title="Cancel Order?"
        maxWidth="sm"
      >
        <div className="space-y-5">
          <p className="text-xs sm:text-sm font-body text-stone-muted leading-relaxed">
            Are you sure you want to cancel order{" "}
            <strong className="text-charcoal font-mono">
              {confirmCancelOrder?.orderNumber}
            </strong>
            ? Reserved studio inventory will be released immediately.
          </p>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmCancelOrder(null)}
            >
              Keep Order
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={isProcessingOrderAction}
              onClick={handleConfirmCancelOrder}
            >
              Confirm Cancellation
            </Button>
          </div>
        </div>
      </Modal>

      {/* Request Return Confirmation Modal */}
      <Modal
        isOpen={!!confirmReturnOrder}
        onClose={() => setConfirmReturnOrder(null)}
        title="Request Freight Return?"
        maxWidth="sm"
      >
        <div className="space-y-5">
          <p className="text-xs sm:text-sm font-body text-stone-muted leading-relaxed">
            Request a return pickup for delivered order{" "}
            <strong className="text-charcoal font-mono">
              {confirmReturnOrder?.orderNumber}
            </strong>
            ?
          </p>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmReturnOrder(null)}
            >
              Close
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={isProcessingOrderAction}
              onClick={handleConfirmReturnOrder}
            >
              Submit Return Request
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
