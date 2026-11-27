import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem, DeliveryTier } from "@/types";
import { api, DELIVERY_OPTIONS } from "@/services/api";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  deliveryTier: DeliveryTier;
  promoCode: string;
  discountPercentage: number;
  serverSummary: {
    subtotal: number;
    discountAmount: number;
    shippingFee: number;
    taxAmount: number;
    totalAmount: number;
  } | null;
  isSyncing: boolean;
  error: string | null;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  setDeliveryTier: (tier: DeliveryTier) => void;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  clearCart: () => void;
  syncWithBackend: () => Promise<void>;
  refreshFromBackend: () => Promise<void>;
  subtotal: () => number;
  shippingFee: () => number;
  discountAmount: () => number;
  taxAmount: () => number;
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
      serverSummary: null,
      isSyncing: false,
      error: null,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      addItem: (item) => {
        set((state) => {
          const existing = state.items.find((i) => i.variantId === item.variantId);
          const maxStock = item.availableStock ?? existing?.availableStock ?? 99;
          if (existing) {
            const nextQty = Math.min(maxStock, existing.quantity + item.quantity);
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId ? { ...i, quantity: nextQty } : i
              ),
              isOpen: true,
              serverSummary: null,
              error:
                existing.quantity + item.quantity > maxStock
                  ? `Only ${maxStock} available in stock.`
                  : null,
            };
          }
          return {
            items: [...state.items, { ...item, quantity: Math.min(maxStock, item.quantity) }],
            isOpen: true,
            serverSummary: null,
            error: null,
          };
        });

        const { deliveryTier, promoCode } = get();
        void api
          .addCartItem(item.productId, item.variantId, item.quantity, deliveryTier, promoCode || undefined)
          .then((res) => {
            if (res?.items) {
              set({
                items: res.items,
                serverSummary: {
                  subtotal: res.subtotal,
                  discountAmount: res.discountAmount,
                  shippingFee: res.shippingFee,
                  taxAmount: res.taxAmount,
                  totalAmount: res.totalAmount,
                },
              });
            }
          })
          .catch(() => {
            // Keep optimistic/local fallback if offline
          });
      },

      removeItem: (variantId) => {
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
          serverSummary: null,
          error: null,
        }));
        const { deliveryTier, promoCode } = get();
        void api
          .removeCartItem(variantId, deliveryTier, promoCode || undefined)
          .then((res) => {
            if (res?.items) {
              set({
                items: res.items,
                serverSummary: {
                  subtotal: res.subtotal,
                  discountAmount: res.discountAmount,
                  shippingFee: res.shippingFee,
                  taxAmount: res.taxAmount,
                  totalAmount: res.totalAmount,
                },
              });
            }
          });
      },

      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(variantId);
          return;
        }
        set((state) => {
          const item = state.items.find((i) => i.variantId === variantId);
          const maxStock = item?.availableStock ?? 99;
          const clampedQty = Math.min(maxStock, quantity);
          return {
            items: state.items.map((i) =>
              i.variantId === variantId ? { ...i, quantity: clampedQty } : i
            ),
            serverSummary: null,
            error: quantity > maxStock ? `Maximum ${maxStock} units available.` : null,
          };
        });
        const { deliveryTier, promoCode } = get();
        void api
          .updateCartItem(variantId, quantity, deliveryTier, promoCode || undefined)
          .then((res) => {
            if (res?.items) {
              set({
                items: res.items,
                serverSummary: {
                  subtotal: res.subtotal,
                  discountAmount: res.discountAmount,
                  shippingFee: res.shippingFee,
                  taxAmount: res.taxAmount,
                  totalAmount: res.totalAmount,
                },
                error: null,
              });
            }
          })
          .catch((err) => {
            if (err?.message) {
              set({ error: err.message });
            }
          });
      },

      setDeliveryTier: (deliveryTier) => {
        set({ deliveryTier, serverSummary: null });
        void get().refreshFromBackend();
      },

      applyPromoCode: (code) => {
        const cleanCode = code.trim().toUpperCase();
        if (cleanCode === "WELCOME10" || cleanCode === "ARCHITECT10") {
          set({ promoCode: cleanCode, discountPercentage: 10, serverSummary: null });
          void get().refreshFromBackend();
          return { success: true, message: `10% discount (${cleanCode}) applied.` };
        }
        if (cleanCode === "FURNIVIEW15") {
          set({ promoCode: cleanCode, discountPercentage: 15, serverSummary: null });
          void get().refreshFromBackend();
          return { success: true, message: "15% discount applied." };
        }
        return { success: false, message: "Invalid promo code. Try ARCHITECT10 or WELCOME10." };
      },

      clearCart: () => {
        set({
          items: [],
          promoCode: "",
          discountPercentage: 0,
          serverSummary: null,
          error: null,
        });
        void api.clearCartRemote();
      },

      syncWithBackend: async () => {
        const currentItems = get().items;
        const { deliveryTier, promoCode } = get();
        set({ isSyncing: true, error: null });
        try {
          const payload = currentItems.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          }));
          const res = await api.syncCart(payload, deliveryTier, promoCode || undefined);
          if (res?.items) {
            set({
              items: res.items,
              serverSummary: {
                subtotal: res.subtotal,
                discountAmount: res.discountAmount,
                shippingFee: res.shippingFee,
                taxAmount: res.taxAmount,
                totalAmount: res.totalAmount,
              },
              isSyncing: false,
            });
          } else {
            set({ isSyncing: false });
          }
        } catch {
          set({ isSyncing: false });
        }
      },

      refreshFromBackend: async () => {
        const { deliveryTier, promoCode } = get();
        try {
          const res = await api.getCart(deliveryTier, promoCode || undefined);
          if (res?.items) {
            set({
              items: res.items,
              serverSummary: {
                subtotal: res.subtotal,
                discountAmount: res.discountAmount,
                shippingFee: res.shippingFee,
                taxAmount: res.taxAmount,
                totalAmount: res.totalAmount,
              },
            });
          }
        } catch {
          // keep local state if API unreachable
        }
      },

      subtotal: () => {
        const srv = get().serverSummary;
        if (srv) return srv.subtotal;
        return get().items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
      },

      shippingFee: () => {
        const srv = get().serverSummary;
        if (srv) return srv.shippingFee;
        const sub = get().subtotal();
        if (sub === 0) return 0;
        const tier = DELIVERY_OPTIONS.find((t) => t.id === get().deliveryTier);
        if (!tier) return 99;
        if (tier.freeThreshold && sub >= tier.freeThreshold) {
          return 0;
        }
        return tier.price;
      },

      discountAmount: () => {
        const srv = get().serverSummary;
        if (srv && get().promoCode) return srv.discountAmount;
        const sub = get().subtotal();
        return (sub * get().discountPercentage) / 100;
      },

      taxAmount: () => {
        const srv = get().serverSummary;
        if (srv) return srv.taxAmount;
        const sub = get().subtotal();
        const disc = get().discountAmount();
        return Math.max(0, (sub - disc) * 0.0825);
      },

      totalAmount: () => {
        const srv = get().serverSummary;
        if (srv) return srv.totalAmount;
        const sub = get().subtotal();
        const ship = get().shippingFee();
        const disc = get().discountAmount();
        const tax = (sub - disc) * 0.085;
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
