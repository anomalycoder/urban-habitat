import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "@/types";

interface WishlistState {
  items: Product[];
  toggleWishlist: (product: Product) => boolean; // returns true if added, false if removed
  isInWishlist: (productId: string) => boolean;
  removeItem: (productId: string) => void;
  clearWishlist: () => void;
  totalCount: () => number;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggleWishlist: (product) => {
        const exists = get().items.some((i) => i.id === product.id);
        if (exists) {
          set((state) => ({
            items: state.items.filter((i) => i.id !== product.id),
          }));
          return false;
        } else {
          set((state) => ({
            items: [product, ...state.items],
          }));
          return true;
        }
      },
      isInWishlist: (productId) => get().items.some((i) => i.id === productId),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== productId),
        })),
      clearWishlist: () => set({ items: [] }),
      totalCount: () => get().items.length,
    }),
    {
      name: "furniview_wishlist_storage",
    }
  )
);
