import React, { useState } from "react";
import { useCartStore } from "@/stores/cartStore";
import { useAuthStore } from "@/stores/authStore";
import { api } from "@/services/api";
import { Order, ShippingAddress, DeliveryTier } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PaymentMethodLogos } from "@/components/ui/PaymentMethodLogos";
import { DeliveryTierSelector } from "@/features/product/DeliveryTierSelector";
import { formatCurrency } from "@/lib/utils";
import {
  ShieldCheck,
  Check,
  CreditCard,
  Truck,
  ArrowLeft,
  ArrowRight,
  Printer,
  Sparkles,
} from "lucide-react";

interface MultiStepCheckoutProps {
  onOrderSuccess: (order: Order) => void;
  onReturnToShop: () => void;
}

export function MultiStepCheckout({
  onOrderSuccess,
  onReturnToShop,
}: MultiStepCheckoutProps) {
  const {
    items,
    deliveryTier,
    setDeliveryTier,
    subtotal,
    shippingFee,
    discountAmount,
    totalAmount,
    clearCart,
  } = useCartStore();

  const { currentUser } = useAuthStore();

  // Current Step: 1 (Address), 2 (Delivery), 3 (Payment), 4 (Review), 5 (Confirmation)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Address state
  const nameParts = (currentUser?.fullName || "").trim().split(/\s+/);
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    firstName: nameParts[0] || "",
    lastName: nameParts.slice(1).join(" ") || "",
    email: currentUser?.email || "",
    phone: currentUser?.phone || "",
    streetAddress: "",
    apartmentSuite: "",
    city: "",
    stateProvince: "",
    postalCode: "",
    country: "United States",
    hasStairs: false,
    hasFreightElevator: true,
    deliveryNotes: "",
  });

  // Simulated Payment Form State
  const [cardNumber, setCardNumber] = useState("4242 •••• •••• 4242");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvc, setCardCvc] = useState("889");
  const [cardholderName, setCardholderName] = useState(currentUser?.fullName || "");

  const sub = subtotal();
  const ship = shippingFee();
  const disc = discountAmount();
  const total = totalAmount();

  const handleNextFromAddress = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep(2);
  };

  const handleNextFromDelivery = () => {
    setCurrentStep(3);
  };

  const handleNextFromPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep(4);
  };

  const handleFinalOrderSubmit = async () => {
    setIsSubmitting(true);
    try {
      const order = await api.createOrder({
        customerId: currentUser?.id || "",
        customerName: `${shippingAddress.firstName} ${shippingAddress.lastName}`.trim(),
        customerEmail: shippingAddress.email,
        items,
        subtotal: sub,
        shippingFee: ship,
        taxAmount: (sub - disc) * 0.085,
        discountAmount: disc,
        totalAmount: total,
        deliveryTier,
        shippingAddress,
        paymentToken: "tok_simulated_test_4242",
      });

      setCreatedOrder(order);
      clearCart();
      setCurrentStep(5);
      onOrderSuccess(order);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0 && currentStep !== 5) {
    return (
      <div className="max-w-2xl mx-auto py-24 px-6 text-center space-y-4">
        <h2 className="font-serif text-3xl text-charcoal">Your cart is empty</h2>
        <p className="text-xs text-stone-muted">
          Please add furniture pieces to your bag prior to proceeding to checkout.
        </p>
        <Button variant="primary" size="md" onClick={onReturnToShop}>
          Return to Catalog
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Progress Stepper */}
      <div className="max-w-3xl mx-auto mb-12">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
          {[
            { num: 1, label: "1. Address" },
            { num: 2, label: "2. Delivery Tier" },
            { num: 3, label: "3. Payment (Simulated)" },
            { num: 4, label: "4. Review" },
            { num: 5, label: "5. Confirmation" },
          ].map((s) => (
            <div
              key={s.num}
              className={`flex items-center gap-1.5 ${
                currentStep >= s.num ? "text-charcoal font-bold" : "text-stone-400"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                  currentStep > s.num
                    ? "bg-emerald-800 text-white"
                    : currentStep === s.num
                    ? "bg-charcoal text-white"
                    : "border border-stone-300 text-stone-400"
                }`}
              >
                {currentStep > s.num ? <Check className="h-3.5 w-3.5" /> : s.num}
              </span>
              <span className="hidden sm:inline">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Confirmation Step (Step 5) */}
      {currentStep === 5 && createdOrder && (
        <div className="max-w-2xl mx-auto bg-white border border-border p-8 sm:p-12 rounded-sm shadow-subtle space-y-8 text-center animate-in fade-in duration-300">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-800 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
            <Check className="h-8 w-8 stroke-[2.5]" />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] uppercase tracking-widest text-emerald-800 font-bold bg-emerald-50 px-3 py-1 rounded-sm border border-emerald-200">
              Order Confirmed & Atelier Dispatched
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-charcoal font-normal mt-2">
              Thank you, {createdOrder.customerName}
            </h2>
            <p className="text-xs text-stone-muted">
              Order Reference:{" "}
              <strong className="text-charcoal font-mono text-sm">
                {createdOrder.orderNumber}
              </strong>
            </p>
          </div>

          <div className="bg-parchment p-6 rounded-sm border border-border text-left text-xs space-y-3">
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-stone-muted">Freight Tracking:</span>
              <span className="font-mono font-medium text-charcoal">
                {createdOrder.trackingNumber} ({createdOrder.freightCarrier})
              </span>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-stone-muted">Selected Tier:</span>
              <span className="capitalize font-medium text-charcoal">
                {createdOrder.deliveryTier.replace(/_/g, " ")}
              </span>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-stone-muted">Estimated Delivery Appointment:</span>
              <span className="font-medium text-emerald-900">
                {createdOrder.deliveryAppointmentWindow}
              </span>
            </div>
            <div className="flex justify-between pt-1 font-semibold text-sm">
              <span>Total Settled:</span>
              <span>{formatCurrency(createdOrder.totalAmount)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Button
              variant="outline"
              size="md"
              className="w-full sm:w-auto flex items-center gap-2"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" />
              Print Architectural Receipt
            </Button>
            <Button
              variant="primary"
              size="md"
              className="w-full sm:w-auto"
              onClick={onReturnToShop}
            >
              Continue Exploring Catalog
            </Button>
          </div>
        </div>
      )}

      {/* Checkout Workflow Grid (Steps 1 to 4) */}
      {currentStep < 5 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Form Column (7 cols) */}
          <div className="lg:col-span-7 space-y-8">
            {/* Step 1: Address & Access Survey */}
            {currentStep === 1 && (
              <form onSubmit={handleNextFromAddress} className="space-y-6 bg-white p-6 sm:p-8 border border-border rounded-sm">
                <div className="border-b border-border pb-4">
                  <h3 className="font-serif text-2xl text-charcoal font-normal">
                    Freight Delivery Address
                  </h3>
                  <p className="text-xs text-stone-muted mt-1">
                    Furniture requires a verified physical street address (no P.O. boxes).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="First Name"
                    value={shippingAddress.firstName}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, firstName: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Last Name"
                    value={shippingAddress.lastName}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, lastName: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Email (For Dispatch Alerts)"
                    type="email"
                    value={shippingAddress.email}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, email: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Phone (For Freight Appointment Pre-Call)"
                    type="tel"
                    value={shippingAddress.phone}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, phone: e.target.value })
                    }
                    required
                  />
                </div>

                <Input
                  label="Street Address (Destination)"
                  value={shippingAddress.streetAddress}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, streetAddress: e.target.value })
                  }
                  required
                />

                <Input
                  label="Apartment, Suite, Unit, Penthouse (Optional)"
                  value={shippingAddress.apartmentSuite}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, apartmentSuite: e.target.value })
                  }
                />

                <div className="grid grid-cols-3 gap-3">
                  <Input
                    label="City"
                    value={shippingAddress.city}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, city: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="State"
                    value={shippingAddress.stateProvince}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, stateProvince: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Zip / Postal"
                    value={shippingAddress.postalCode}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, postalCode: e.target.value })
                    }
                    required
                  />
                </div>

                {/* Spatial Survey */}
                <div className="p-4 bg-parchment rounded-sm border border-border space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-charcoal block">
                    Building Access Survey
                  </span>
                  <div className="space-y-2 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={shippingAddress.hasFreightElevator}
                        onChange={(e) =>
                          setShippingAddress({
                            ...shippingAddress,
                            hasFreightElevator: e.target.checked,
                          })
                        }
                        className="rounded-sm accent-charcoal"
                      />
                      <span>Freight elevator available at destination</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={shippingAddress.hasStairs}
                        onChange={(e) =>
                          setShippingAddress({
                            ...shippingAddress,
                            hasStairs: e.target.checked,
                          })
                        }
                        className="rounded-sm accent-charcoal"
                      />
                      <span>Destination requires carrying piece up 2+ flights of stairs</span>
                    </label>
                  </div>
                </div>

                <Button type="submit" variant="primary" size="lg" className="w-full">
                  Proceed to Delivery Options
                </Button>
              </form>
            )}

            {/* Step 2: Delivery Tier Selection */}
            {currentStep === 2 && (
              <div className="space-y-6 bg-white p-6 sm:p-8 border border-border rounded-sm">
                <div className="border-b border-border pb-4">
                  <h3 className="font-serif text-2xl text-charcoal font-normal">
                    Select White-Glove Logistics Tier
                  </h3>
                  <p className="text-xs text-stone-muted mt-1">
                    Delivered directly to {shippingAddress.streetAddress}, {shippingAddress.city}.
                  </p>
                </div>

                <DeliveryTierSelector
                  selectedTier={deliveryTier}
                  onSelectTier={setDeliveryTier}
                  orderSubtotal={sub}
                />

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" size="md" onClick={() => setCurrentStep(1)}>
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Back
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    className="flex-1"
                    onClick={handleNextFromDelivery}
                  >
                    Continue to Payment
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Payment (Simulated Stripe Elements) */}
            {currentStep === 3 && (
              <form onSubmit={handleNextFromPayment} className="space-y-6 bg-white p-6 sm:p-8 border border-border rounded-sm">
                <div className="border-b border-border pb-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-2xl text-charcoal font-normal">
                      Payment Authorization
                    </h3>
                    <div className="flex items-center gap-1 text-[11px] text-stone-muted">
                      <ShieldCheck className="h-4 w-4 text-emerald-700" />
                      <span>256-Bit SSL Encrypted</span>
                    </div>
                  </div>
                  <p className="text-xs text-stone-muted mt-1">
                    PCI-DSS SAQ-A compliant. Card numbers never touch FurniView application servers.
                  </p>
                </div>

                {/* Simulated Payment Notice Banner */}
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-sm text-xs text-amber-900 flex items-start gap-2">
                  <Sparkles className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <strong>Simulated Test Environment:</strong> Real payment gateways are not billed. Test credit card details are pre-filled below.
                  </div>
                </div>

                <div className="space-y-4">
                  <Input
                    label="Cardholder Name"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    required
                  />

                  <div className="relative">
                    <Input
                      label="Card Number (Test Mode)"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      required
                    />
                    <CreditCard className="absolute right-3 top-8 h-4 w-4 text-stone-muted" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Expires (MM/YY)"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      required
                    />
                    <Input
                      label="CVC / Security Code"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-[11px] uppercase tracking-wider text-stone-muted font-medium">
                    Accepted Methods
                  </span>
                  <PaymentMethodLogos theme="light" />
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={() => setCurrentStep(2)}
                  >
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Back
                  </Button>
                  <Button type="submit" variant="primary" size="md" className="flex-1">
                    Review Order Summary
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </form>
            )}

            {/* Step 4: Final Review */}
            {currentStep === 4 && (
              <div className="space-y-6 bg-white p-6 sm:p-8 border border-border rounded-sm">
                <div className="border-b border-border pb-4">
                  <h3 className="font-serif text-2xl text-charcoal font-normal">
                    Final Order Review
                  </h3>
                  <p className="text-xs text-stone-muted mt-1">
                    Please verify your shipping address, delivery tier, and bespoke specifications before authorizing.
                  </p>
                </div>

                {/* Shipping & Delivery Review Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-parchment rounded-sm border border-border space-y-1">
                    <div className="flex justify-between font-semibold uppercase text-charcoal">
                      <span>Delivery Address</span>
                      <button
                        onClick={() => setCurrentStep(1)}
                        className="text-terracotta underline"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="text-charcoal font-medium">
                      {shippingAddress.firstName} {shippingAddress.lastName}
                    </p>
                    <p className="text-stone-muted">{shippingAddress.streetAddress}</p>
                    <p className="text-stone-muted">
                      {shippingAddress.city}, {shippingAddress.stateProvince} {shippingAddress.postalCode}
                    </p>
                  </div>

                  <div className="p-4 bg-parchment rounded-sm border border-border space-y-1">
                    <div className="flex justify-between font-semibold uppercase text-charcoal">
                      <span>Logistics Tier</span>
                      <button
                        onClick={() => setCurrentStep(2)}
                        className="text-terracotta underline"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="text-charcoal font-medium capitalize">
                      {deliveryTier.replace(/_/g, " ")}
                    </p>
                    <p className="text-stone-muted">
                      {ship === 0 ? "Complimentary Freight" : `${formatCurrency(ship)} Flat Rate`}
                    </p>
                  </div>
                </div>

                {/* Items in order */}
                <div className="divide-y divide-border pt-2">
                  {items.map((item) => (
                    <div key={item.variantId} className="py-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.thumbnail}
                          alt=""
                          className="w-12 h-12 object-cover rounded-sm bg-parchment border border-border"
                        />
                        <div>
                          <p className="font-semibold text-charcoal">{item.title}</p>
                          <p className="text-stone-muted">Finish: {item.colorName} • Qty {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-semibold text-charcoal">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3 pt-4 border-t border-border">
                  <Button variant="outline" size="md" onClick={() => setCurrentStep(3)}>
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Back
                  </Button>
                  <Button
                    variant="primary"
                    size="lg"
                    isLoading={isSubmitting}
                    className="flex-1"
                    onClick={handleFinalOrderSubmit}
                  >
                    Authorize Order • {formatCurrency(total)}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Sticky Order Summary (5 cols) */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 bg-white border border-border p-6 rounded-sm shadow-subtle space-y-6">
              <h4 className="font-serif text-lg text-charcoal font-medium border-b border-border pb-3">
                Order Summary
              </h4>

              {/* Items summary */}
              <div className="max-h-60 overflow-y-auto divide-y divide-border/60">
                {items.map((item) => (
                  <div key={item.variantId} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={item.thumbnail}
                        alt=""
                        className="w-10 h-10 object-cover rounded-sm bg-parchment"
                      />
                      <div>
                        <p className="font-medium text-charcoal truncate max-w-[170px]">
                          {item.title}
                        </p>
                        <p className="text-[10px] text-stone-muted">{item.colorName} × {item.quantity}</p>
                      </div>
                    </div>
                    <span className="text-charcoal font-semibold">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Calculations */}
              <div className="space-y-2 text-xs text-stone-muted pt-4 border-t border-border">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-charcoal font-medium">{formatCurrency(sub)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Freight Delivery</span>
                  <span className="text-charcoal font-medium">
                    {ship === 0 ? "Complimentary" : formatCurrency(ship)}
                  </span>
                </div>
                {disc > 0 && (
                  <div className="flex justify-between text-terracotta font-medium">
                    <span>Discount</span>
                    <span>-{formatCurrency(disc)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Estimated Tax (8.5%)</span>
                  <span className="text-charcoal font-medium">
                    {formatCurrency((sub - disc) * 0.085)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold text-charcoal pt-3 border-t border-border">
                  <span>Total Due</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="p-3 bg-parchment rounded-sm border border-border text-[11px] text-stone-muted flex items-center gap-2">
                <Truck className="h-4 w-4 text-charcoal shrink-0" />
                <span>
                  Includes liftgate delivery, scheduled appointment window, and in-transit insurance.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
