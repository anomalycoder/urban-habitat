import { describe, it, expect } from "vitest";
import { api } from "@/services/api";

describe("Typed API Layer & State Transitions", () => {
  it("fetches catalog products and applies room filter", async () => {
    const res = await api.getProducts({ roomCategory: "living" });
    expect(res.items.length).toBeGreaterThan(0);
    expect(res.items.every((p) => p.roomCategory === "living")).toBe(true);
  });

  it("searches catalog pieces by term (e.g. Travertine)", async () => {
    const res = await api.getProducts({ searchQuery: "travertine" });
    expect(res.items.length).toBeGreaterThan(0);
    expect(res.items[0].title).toContain("Travertine");
  });

  it("creates a customer order and confirms payment", async () => {
    const order = await api.createOrder({
      customerId: "usr-customer-1",
      customerName: "Eleanor Vance",
      customerEmail: "eleanor@example.com",
      items: [
        {
          productId: "prod-2",
          variantId: "var-2-cognac",
          title: "Kanso Solid Walnut Low Lounge Chair",
          slug: "kanso-lounge",
          colorName: "Cognac Leather",
          hexColor: "#9E5B32",
          fabricName: "Top-Grain Saddle Leather",
          unitPrice: 1650,
          quantity: 1,
          thumbnail: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c",
          dimensions: {
            unit: "in",
            width: 32,
            depth: 35,
            height: 28,
            weightLbs: 48,
            minDoorwayWidth: 29,
          },
          requiresFreight: true,
          sellerName: "Kyoto Woodcraft Guild",
        },
      ],
      subtotal: 1650,
      shippingFee: 99,
      taxAmount: 140.25,
      discountAmount: 0,
      totalAmount: 1889.25,
      deliveryTier: "curbside",
      shippingAddress: {
        firstName: "Eleanor",
        lastName: "Vance",
        email: "eleanor@example.com",
        phone: "+1 415 890 2134",
        streetAddress: "450 Sutter St",
        city: "San Francisco",
        stateProvince: "CA",
        postalCode: "94108",
        country: "USA",
        hasStairs: false,
        hasFreightElevator: true,
      },
      paymentToken: "tok_simulated_test",
    });

    expect(order).toBeDefined();
    expect(order.orderNumber).toMatch(/^FV-2026-/);
    expect(order.status).toBe("paid");
    expect(order.totalAmount).toBe(1889.25);
  });

  it("updates seller product inventory quantity", async () => {
    const success = await api.updateProductInventory("prod-1", "var-1-oatmeal", 8);
    expect(success).toBe(true);

    const updated = await api.getProductById("prod-1");
    const variant = updated?.variants.find((v) => v.id === "var-1-oatmeal");
    expect(variant?.stockQuantity).toBe(8);
  });

  it("allows admin to approve a new seller workshop", async () => {
    const success = await api.verifySeller("sel-tuscany-stone", true);
    expect(success).toBe(true);

    const profile = await api.getSellerProfile("sel-tuscany-stone");
    expect(profile?.isVerified).toBe(true);
    expect(profile?.payoutStatus).toBe("active");
  });
});
