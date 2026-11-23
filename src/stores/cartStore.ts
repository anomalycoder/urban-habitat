import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem, DeliveryTier } from "@/types";
import { DELIVERY_OPTIONS } from "@/services/api";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  deliveryTier: DeliveryTier;
  promoCode: string;
  discountPercentage: number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  setDeliveryTier: (tier: DeliveryTier) => void;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  clearCart: () => void;
  subtotal: () => number;
  shippingFee: () => number;
  discountAmount: () => number;
  totalAmount: () => number;
  totalCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      deliveryTier: "room_of_choice",
      promoCode: "",
      discountPercentage: 0,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === item.variantId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
              isOpen: true,
            };
          }
          return {
            items: [...state.items, item],
            isOpen: true,
          };
        }),

      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),

      updateQuantity: (variantId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((i) => i.variantId !== variantId),
            };
          }
          return {
            items: state.items.map((i) =>
              i.variantId === variantId ? { ...i, quantity } : i
            ),
          };
        }),

      setDeliveryTier: (deliveryTier) => set({ deliveryTier }),

      applyPromoCode: (code) => {
        const cleanCode = code.trim().toUpperCase();
        if (cleanCode === "WELCOME10") {
          set({ promoCode: cleanCode, discountPercentage: 10 });
          return { success: true, message: "10% Welcome Discount applied to cart." };
        }
        if (cleanCode === "FURNIVIEW15") {
          set({ promoCode: cleanCode, discountPercentage: 15 });
          return { success: true, message: "15% Architectural Patron discount applied." };
        }
        return { success: false, message: "Invalid promo code. Try WELCOME10" };
      },

      clearCart: () =>
        set({
          items: [],
          promoCode: "",
          discountPercentage: 0,
        }),

      subtotal: () =>
        get().items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),

      shippingFee: () => {
        const sub = get().subtotal();
        if (sub === 0) return 0;
        const tier = DELIVERY_OPTIONS.find((t) => t.id === get().deliveryTier);
        if (!tier) return 99;
        if (tier.freeThreshold && sub >= tier.freeThreshold) {
          return 0; // Free freight tier threshold reached!
        }
        return tier.price;
      },

      discountAmount: () => {
        const sub = get().subtotal();
        return (sub * get().discountPercentage) / 100;
      },

      totalAmount: () => {
        const sub = get().subtotal();
        const ship = get().shippingFee();
        const disc = get().discountAmount();
        const tax = (sub - disc) * 0.085; // 8.5% est. sales tax
        return Math.max(0, sub - disc + ship + tax);
      },

      totalCount: () =>
        get().items.reduce((acc, item) => acc + item.quantity, 0),
    }),
    {
      name: "furniview_cart_storage",
      partialize: (state) => ({
        items: state.items,
        deliveryTier: state.deliveryTier,
        promoCode: state.promoCode,
        discountPercentage: state.discountPercentage,
      }),
    }
  )
);
