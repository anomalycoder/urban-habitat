import { describe, it, expect, beforeEach } from "vitest";
import { useCartStore } from "@/stores/cartStore";
import { CartItem } from "@/types";

describe("Cart Store Logic & Pricing Engine", () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
  });

  const mockItem: CartItem = {
    productId: "prod-1",
    variantId: "var-1-oatmeal",
    title: "Sora Sculptural Bouclé Sectional",
    slug: "sora-sectional",
    colorName: "Oatmeal Bouclé",
    hexColor: "#EAE5D9",
    fabricName: "Alpine Heavy Bouclé",
    unitPrice: 3850,
    quantity: 1,
    thumbnail: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc",
    dimensions: {
      unit: "in",
      width: 104,
      depth: 42,
      height: 31,
      weightLbs: 210,
      minDoorwayWidth: 32,
    },
    requiresFreight: true,
    sellerName: "Nordic Atelier Oslo",
  };

  it("adds an item to the cart and calculates subtotal", () => {
    const store = useCartStore.getState();
    store.addItem(mockItem);

    expect(useCartStore.getState().items.length).toBe(1);
    expect(useCartStore.getState().subtotal()).toBe(3850);
    expect(useCartStore.getState().totalCount()).toBe(1);
  });

  it("increments quantity when duplicate variant is added", () => {
    const store = useCartStore.getState();
    store.addItem(mockItem);
    store.addItem(mockItem);

    expect(useCartStore.getState().items.length).toBe(1);
    expect(useCartStore.getState().items[0].quantity).toBe(2);
    expect(useCartStore.getState().subtotal()).toBe(3850 * 2);
  });

  it("updates and removes line item when quantity reduced to 0", () => {
    const store = useCartStore.getState();
    store.addItem(mockItem);
    store.updateQuantity(mockItem.variantId, 0);

    expect(useCartStore.getState().items.length).toBe(0);
    expect(useCartStore.getState().subtotal()).toBe(0);
  });

  it("applies promo code WELCOME10 for 10% discount", () => {
    const store = useCartStore.getState();
    store.addItem(mockItem);

    const res = store.applyPromoCode("WELCOME10");
    expect(res.success).toBe(true);
    expect(useCartStore.getState().discountAmount()).toBe(385);
  });

  it("calculates complimentary freight when subtotal exceeds threshold", () => {
    const store = useCartStore.getState();
    store.addItem(mockItem); // $3,850 exceeds $2,500 threshold for Room of Choice ($179)
    store.setDeliveryTier("room_of_choice");

    expect(useCartStore.getState().shippingFee()).toBe(0);
  });
});
