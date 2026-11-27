import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "@/types";
import { api } from "@/services/api";
import { useAuthStore } from "@/stores/authStore";

interface WishlistState {
  items: Product[];
  isLoading: boolean;
  error: string | null;
  toggleWishlist: (product: Product) => boolean; // returns true if added, false if removed
  isInWishlist: (productId: string) => boolean;
  removeItem: (productId: string) => void;
  clearWishlist: () => void;
  totalCount: () => number;
  loadFromBackend: () => Promise<void>;
  syncWithBackend: () => Promise<void>;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,
      error: null,

      toggleWishlist: (product) => {
        const exists = get().items.some((i) => i.id === product.id);
        const isSignedIn = Boolean(useAuthStore.getState().currentUser);

        if (exists) {
          set((state) => ({
            items: state.items.filter((i) => i.id !== product.id),
            error: null,
          }));
          if (isSignedIn) {
            void api.removeWishlistItem(product.id);
          }
          return false;
        } else {
          set((state) => {
            if (state.items.some((i) => i.id === product.id)) {
              return state;
            }
            return {
              items: [product, ...state.items],
              error: null,
            };
          });
          if (isSignedIn) {
            void api.addWishlistItem(product.id);
          }
          return true;
        }
      },

      isInWishlist: (productId) => get().items.some((i) => i.id === productId),

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== productId),
          error: null,
        }));
        if (useAuthStore.getState().currentUser) {
          void api.removeWishlistItem(productId);
        }
      },

      clearWishlist: () => {
        set({ items: [], error: null });
        if (useAuthStore.getState().currentUser) {
          void api.clearWishlistRemote();
        }
      },

      totalCount: () => get().items.length,

      loadFromBackend: async () => {
        if (!useAuthStore.getState().currentUser) return;
        set({ isLoading: true, error: null });
        try {
          const data = await api.getWishlist();
          if (data?.items) {
            set({ items: data.items, isLoading: false });
          } else {
            set({ isLoading: false });
          }
        } catch {
          set({ isLoading: false, error: "Unable to synchronize saved pieces right now." });
        }
      },

      syncWithBackend: async () => {
        if (!useAuthStore.getState().currentUser) return;
        const guestIds = get().items.map((p) => p.id);
        set({ isLoading: true, error: null });
        try {
          const data = await api.syncWishlist(guestIds);
          if (data?.items) {
            set({ items: data.items, isLoading: false });
          } else {
            set({ isLoading: false });
          }
        } catch {
          set({ isLoading: false, error: "Unable to synchronize saved pieces." });
        }
      },
    }),
    {
      name: "furniview_wishlist_storage",
      partialize: (state) => ({
        items: state.items,
      }),
    }
  )
);
