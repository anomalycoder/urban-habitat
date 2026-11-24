import {
  Product,
  Order,
  User,
  SellerProfile,
  Review,
  ProductFilters,
  CartItem,
  DeliveryOption,
  DeliveryTier,
  ShippingAddress,
  OrderStatus,
} from "@/types";
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_USERS,
  INITIAL_SELLERS,
  INITIAL_REVIEWS,
} from "./mockData";

// In-memory fallback state during tests/offline
let productsState: Product[] = [...INITIAL_PRODUCTS];
let ordersState: Order[] = [...INITIAL_ORDERS];
let sellersState: SellerProfile[] = [...INITIAL_SELLERS];
let usersState: User[] = [...INITIAL_USERS];
let reviewsState: Review[] = [...INITIAL_REVIEWS];

export const DELIVERY_OPTIONS: DeliveryOption[] = [
  {
    id: "curbside",
    title: "Standard Freight Curbside",
    price: 99,
    freeThreshold: 1500,
    description: "Liftgate drop-off at your street curb or driveway. Package remains in protective transit crate.",
    estimatedBusinessDays: "5–8 Business Days",
  },
  {
    id: "room_of_choice",
    title: "Room of Choice Inside Placement",
    price: 179,
    freeThreshold: 2500,
    description: "2-person freight team brings crated piece inside to your designated room (up to 2 stair flights).",
    estimatedBusinessDays: "4–7 Business Days",
  },
  {
    id: "white_glove",
    title: "White-Glove Inside Placement & Assembly",
    price: 249,
    freeThreshold: 3500,
    description: "Complete uncrating, room placement, hardware assembly, leveling, and all packaging debris removal.",
    estimatedBusinessDays: "3–6 Business Days (Scheduled Window)",
  },
];

const API_BASE = (typeof import.meta !== "undefined" && (import.meta as any).env?.VITE_API_BASE_URL) || "/api/v1";

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      credentials: "include",
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const api = {
  // PRODUCTS / CATALOG
  async getProducts(filters: ProductFilters = {}): Promise<{
    items: Product[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const params = new URLSearchParams();
    if (filters.searchQuery) params.append("searchQuery", filters.searchQuery);
    if (filters.roomCategory && filters.roomCategory !== "all") params.append("roomCategory", filters.roomCategory);
    if (filters.category && filters.category !== "all") params.append("category", filters.category);
    if (filters.collection && filters.collection !== "all") params.append("collection", filters.collection);
    if (filters.minPrice !== undefined) params.append("minPrice", String(filters.minPrice));
    if (filters.maxPrice !== undefined) params.append("maxPrice", String(filters.maxPrice));
    if (filters.inStockOnly) params.append("inStockOnly", "true");
    if (filters.readyToShipOnly) params.append("readyToShipOnly", "true");
    if (filters.sortBy) params.append("sortBy", filters.sortBy);

    const remote = await request<{
      items: Product[];
      total: number;
      page: number;
      totalPages: number;
    }>(`/products?${params.toString()}`);

    if (remote) {
      return remote;
    }

    // Fallback in-memory
    let result = [...productsState].filter((p) => p.isActive && p.isApproved);
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.materials.primaryMaterial.toLowerCase().includes(q) ||
          p.roomCategory.toLowerCase().includes(q)
      );
    }
    if (filters.roomCategory && filters.roomCategory !== "all") {
      result = result.filter((p) => p.roomCategory === filters.roomCategory);
    }
    if (filters.category && filters.category !== "all") {
      result = result.filter((p) => p.category === filters.category);
    }
    if (filters.collection && filters.collection !== "all") {
      result = result.filter((p) => p.collections.includes(filters.collection!));
    }
    if (filters.minPrice !== undefined) {
      result = result.filter((p) => p.basePrice >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined) {
      result = result.filter((p) => p.basePrice <= filters.maxPrice!);
    }
    if (filters.inStockOnly) {
      result = result.filter((p) =>
        p.variants.some((v) => v.stockQuantity - v.reservedQuantity > 0)
      );
    }
    if (filters.readyToShipOnly) {
      result = result.filter((p) => p.leadTimeWeeks <= 1);
    }

    switch (filters.sortBy) {
      case "price-asc":
        result.sort((a, b) => a.basePrice - b.basePrice);
        break;
      case "price-desc":
        result.sort((a, b) => b.basePrice - a.basePrice);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      default:
        break;
    }

    return {
      items: result,
      total: result.length,
      page: 1,
      totalPages: 1,
    };
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const remote = await request<Product>(`/products/slug/${encodeURIComponent(slug)}`);
    if (remote) return remote;
    const product = productsState.find((p) => p.slug === slug);
    return product || null;
  },

  async getProductById(id: string): Promise<Product | null> {
    const remote = await request<Product>(`/products/${encodeURIComponent(id)}`);
    if (remote) return remote;
    const product = productsState.find((p) => p.id === id);
    return product || null;
  },

  async getRelatedProducts(productId: string): Promise<Product[]> {
    const remote = await request<Product[]>(`/products/${encodeURIComponent(productId)}/related`);
    if (remote) return remote;
    const target = productsState.find((p) => p.id === productId);
    if (!target) return productsState.slice(0, 4);
    return productsState
      .filter((p) => p.id !== productId && p.roomCategory === target.roomCategory)
      .slice(0, 4);
  },

  // REVIEWS
  async getProductReviews(productId: string): Promise<Review[]> {
    const remote = await request<Review[]>(`/reviews/products/${encodeURIComponent(productId)}`);
    if (remote) return remote;
    return reviewsState.filter((r) => r.productId === productId);
  },

  async addReview(reviewData: Omit<Review, "id" | "date" | "verifiedPurchase">): Promise<Review> {
    const remote = await request<Review>("/reviews", {
      method: "POST",
      body: JSON.stringify(reviewData),
    });
    if (remote) {
      reviewsState = [remote, ...reviewsState];
      return remote;
    }

    const newReview: Review = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      date: "Just now",
      verifiedPurchase: true,
    };
    reviewsState = [newReview, ...reviewsState];
    return newReview;
  },

  // ORDERS & CHECKOUT
  async getCustomerOrders(customerId: string): Promise<Order[]> {
    const remote = await request<Order[]>(`/orders?customerId=${encodeURIComponent(customerId)}`);
    if (remote) return remote;
    return ordersState.filter((o) => o.customerId === customerId);
  },

  async getOrderById(orderId: string): Promise<Order | null> {
    const remote = await request<Order>(`/orders/${encodeURIComponent(orderId)}`);
    if (remote) return remote;
    return ordersState.find((o) => o.id === orderId || o.orderNumber === orderId) || null;
  },

  async createOrder(payload: {
    customerId: string;
    customerName: string;
    customerEmail: string;
    items: CartItem[];
    subtotal: number;
    shippingFee: number;
    taxAmount: number;
    discountAmount: number;
    totalAmount: number;
    deliveryTier: DeliveryTier;
    shippingAddress: ShippingAddress;
    paymentToken: string;
  }): Promise<Order> {
    const remote = await request<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (remote) {
      ordersState = [remote, ...ordersState];
      return remote;
    }

    // Fallback simulation
    const orderNumber = `FV-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerId: payload.customerId,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      status: "paid",
      items: payload.items.map((item) => ({
        id: `item-${Date.now()}-${item.variantId}`,
        productId: item.productId,
        variantId: item.variantId,
        title: item.title,
        colorName: item.colorName,
        thumbnail: item.thumbnail,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        totalPrice: item.unitPrice * item.quantity,
        sellerId: "sel-nordic-craft",
      })),
      subtotal: payload.subtotal,
      shippingFee: payload.shippingFee,
      taxAmount: payload.taxAmount,
      discountAmount: payload.discountAmount,
      totalAmount: payload.totalAmount,
      deliveryTier: payload.deliveryTier,
      shippingAddress: payload.shippingAddress,
      trackingNumber: `FRG-${Math.floor(10000 + Math.random() * 90000)}-CEVA`,
      freightCarrier: "CEVA Logistics White-Glove",
      deliveryAppointmentWindow: "Est. 4–6 Business Days (Pre-Call scheduled)",
      createdAt: new Date().toISOString(),
    };

    ordersState = [newOrder, ...ordersState];
    return newOrder;
  },

  // SELLER PORTAL API
  async getSellerProfile(sellerId: string): Promise<SellerProfile | null> {
    const remote = await request<SellerProfile>(`/sellers/${encodeURIComponent(sellerId)}/profile`);
    if (remote) return remote;
    return sellersState.find((s) => s.id === sellerId) || null;
  },

  async getSellerProducts(sellerId: string): Promise<Product[]> {
    const remote = await request<Product[]>(`/sellers/${encodeURIComponent(sellerId)}/products`);
    if (remote) return remote;
    return productsState.filter((p) => p.sellerId === sellerId);
  },

  async getSellerOrders(sellerId: string): Promise<Order[]> {
    const remote = await request<Order[]>(`/sellers/${encodeURIComponent(sellerId)}/orders`);
    if (remote) return remote;
    return ordersState.filter((o) => o.items.some((item) => item.sellerId === sellerId));
  },

  async updateProductInventory(
    productId: string,
    variantId: string,
    newStock: number
  ): Promise<boolean> {
    const remote = await request<{ success: boolean; newStock: number }>(
      `/sellers/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}/inventory`,
      {
        method: "PATCH",
        body: JSON.stringify({ newStock }),
      }
    );
    if (remote?.success) return true;

    const prod = productsState.find((p) => p.id === productId);
    if (!prod) return false;
    const variant = prod.variants.find((v) => v.id === variantId);
    if (!variant) return false;
    variant.stockQuantity = newStock;
    return true;
  },

  async addProductBySeller(
    sellerId: string,
    productData: Partial<Product>
  ): Promise<Product> {
    const remote = await request<Product>(`/sellers/${encodeURIComponent(sellerId)}/products`, {
      method: "POST",
      body: JSON.stringify(productData),
    });
    if (remote) {
      productsState = [remote, ...productsState];
      return remote;
    }

    const seller = sellersState.find((s) => s.id === sellerId);
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      sellerId,
      sellerName: seller?.businessName || "Artisan Workshop",
      sellerRating: 5.0,
      title: productData.title || "Untitled Furniture Piece",
      slug: (productData.title || "untitled-piece").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      tagline: productData.tagline || "Handcrafted architectural piece.",
      description: productData.description || "",
      basePrice: productData.basePrice || 1000,
      roomCategory: productData.roomCategory || "living",
      category: productData.category || "sofas",
      collections: productData.collections || ["The Artisan Series"],
      dimensions: productData.dimensions || {
        unit: "in",
        width: 60,
        depth: 30,
        height: 30,
        weightLbs: 80,
        minDoorwayWidth: 32,
      },
      materials: productData.materials || {
        primaryMaterial: "Solid American Oak",
      },
      variants: productData.variants || [],
      rating: 5.0,
      reviewCount: 0,
      isCustomizable: false,
      leadTimeWeeks: productData.leadTimeWeeks || 2,
      requiresFreight: true,
      isActive: true,
      isApproved: false,
      createdAt: new Date().toISOString(),
    };

    productsState = [newProduct, ...productsState];
    return newProduct;
  },

  async updateOrderStatus(orderId: string, newStatus: OrderStatus): Promise<boolean> {
    const remote = await request<{ success: boolean; status: string }>(
      `/orders/${encodeURIComponent(orderId)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      }
    );
    if (remote?.success) return true;

    const order = ordersState.find((o) => o.id === orderId);
    if (!order) return false;
    order.status = newStatus;
    return true;
  },

  // ADMIN PORTAL API
  async getAllSellers(): Promise<SellerProfile[]> {
    const remote = await request<SellerProfile[]>("/admin/sellers");
    if (remote) return remote;
    return [...sellersState];
  },

  async verifySeller(sellerId: string, approve: boolean): Promise<boolean> {
    const remote = await request<{ success: boolean }>(
      `/admin/sellers/${encodeURIComponent(sellerId)}/verify`,
      {
        method: "PATCH",
        body: JSON.stringify({ approve }),
      }
    );
    if (remote?.success) return true;

    const seller = sellersState.find((s) => s.id === sellerId);
    if (!seller) return false;
    seller.isVerified = approve;
    seller.payoutStatus = approve ? "active" : "suspended";
    return true;
  },

  async getAllProductsForAdmin(): Promise<Product[]> {
    const remote = await request<Product[]>("/admin/products");
    if (remote) return remote;
    return [...productsState];
  },

  async approveProduct(productId: string, approve: boolean): Promise<boolean> {
    const remote = await request<{ success: boolean }>(
      `/admin/products/${encodeURIComponent(productId)}/approve`,
      {
        method: "PATCH",
        body: JSON.stringify({ approve }),
      }
    );
    if (remote?.success) return true;

    const prod = productsState.find((p) => p.id === productId);
    if (!prod) return false;
    prod.isApproved = approve;
    return true;
  },

  async getAllOrdersForAdmin(): Promise<Order[]> {
    const remote = await request<Order[]>("/admin/orders");
    if (remote) return remote;
    return [...ordersState];
  },

  async updateSellerCommission(sellerId: string, rate: number): Promise<boolean> {
    const remote = await request<{ success: boolean }>(
      `/admin/sellers/${encodeURIComponent(sellerId)}/commission`,
      {
        method: "PATCH",
        body: JSON.stringify({ commissionRate: rate }),
      }
    );
    if (remote?.success) return true;

    const seller = sellersState.find((s) => s.id === sellerId);
    if (!seller) return false;
    seller.commissionRate = rate;
    return true;
  },
};
