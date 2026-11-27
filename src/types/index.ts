export type UserRole = "customer" | "seller" | "admin";

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
  isVerified?: boolean;
  sellerId?: string; // Connected vendor profile
  createdAt: string;
}

export interface AddressRecord {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  streetAddress: string;
  apartmentSuite?: string;
  city: string;
  stateProvince: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
  hasStairs: boolean;
  hasFreightElevator: boolean;
  deliveryNotes?: string;
}

export type RoomCategory =
  | "living"
  | "dining"
  | "bedroom"
  | "office"
  | "outdoor"
  | "entryway";

export type FurnitureCategory =
  | "sofas"
  | "chairs"
  | "tables"
  | "storage"
  | "beds"
  | "lighting"
  | "decor";

export interface SpatialDimensions {
  unit: "in" | "cm";
  width: number;
  depth: number;
  height: number;
  weightLbs: number;
  seatHeight?: number;
  seatDepth?: number;
  armHeight?: number;
  minDoorwayWidth: number;
  boxDimensions?: {
    length: number;
    width: number;
    height: number;
    weightLbs: number;
  };
}

export interface MaterialSpecification {
  primaryMaterial: string; // e.g. "Solid American White Oak"
  secondaryMaterial?: string; // e.g. "Brushed Brass"
  upholsteryComposition?: string; // e.g. "45% Belgian Linen, 35% Cotton, 20% Wool"
  martindaleRubCount?: number; // e.g. 45000 (Durability disclosure)
  woodFinish?: string; // e.g. "Matte Natural Wax"
  joinery?: string; // e.g. "Mortise & Tenon"
  sustainabilityCert?: string; // e.g. "FSC-Certified 100%"
}

export interface ProductVariant {
  id: string;
  sku: string;
  colorName: string;
  hexColor: string;
  fabricName: string;
  priceAdjustment: number;
  stockQuantity: number;
  reservedQuantity: number;
  images: {
    hero: string;
    roomContext: string;
    textureCloseUp: string;
    alternateAngle: string;
    dimensionDiagram: string;
  };
}

export interface Product {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerRating: number;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  basePrice: number;
  originalPrice?: number;
  roomCategory: RoomCategory;
  category: FurnitureCategory;
  collections: string[]; // e.g. ["The Kyoto Edit", "Nordic Boucle"]
  dimensions: SpatialDimensions;
  materials: MaterialSpecification;
  variants: ProductVariant[];
  badges?: string[]; // e.g. ["Ready to Ship", "Handcrafted in Italy", "Bestseller"]
  rating: number;
  reviewCount: number;
  isCustomizable: boolean;
  leadTimeWeeks: number; // e.g. 1 for quick-ship, 4 for bespoke
  requiresFreight: boolean;
  isActive: boolean;
  isApproved: boolean; // Marketplace moderation approval
  createdAt: string;
}

export type DeliveryTier = "curbside" | "room_of_choice" | "white_glove";

export interface DeliveryOption {
  id: DeliveryTier;
  title: string;
  price: number;
  freeThreshold?: number;
  description: string;
  estimatedBusinessDays: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  title: string;
  slug: string;
  colorName: string;
  hexColor: string;
  fabricName: string;
  unitPrice: number;
  quantity: number;
  availableStock?: number;
  inStock?: boolean;
  thumbnail: string;
  dimensions: SpatialDimensions;
  requiresFreight: boolean;
  sellerName: string;
}

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "freight_dispatched"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "return_requested"
  | "refunded";

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  streetAddress: string;
  apartmentSuite?: string;
  city: string;
  stateProvince: string;
  postalCode: string;
  country: string;
  hasStairs: boolean;
  hasFreightElevator: boolean;
  deliveryNotes?: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  variantId: string;
  title: string;
  colorName: string;
  thumbnail: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  sellerId: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  deliveryTier: DeliveryTier;
  shippingAddress: ShippingAddress;
  trackingNumber?: string;
  freightCarrier?: string;
  deliveryAppointmentWindow?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  productTitle: string;
  authorName: string;
  rating: number; // 1-5
  date: string;
  verifiedPurchase: boolean;
  title: string;
  content: string;
  roomPhotoUrl?: string;
  sellerReply?: string;
}

export interface SellerProfile {
  id: string;
  userId: string;
  businessName: string;
  artisanStory: string;
  workshopLocation: string;
  establishedYear: number;
  commissionRate: number; // e.g. 0.15 for 15%
  isVerified: boolean;
  activeProductsCount: number;
  totalOrdersCount: number;
  totalRevenue: number;
  averageRating: number;
  payoutStatus: "active" | "pending_review" | "suspended";
}

export interface ProductFilters {
  searchQuery?: string;
  roomCategory?: RoomCategory | "all";
  category?: FurnitureCategory | "all";
  collection?: string | "all";
  minPrice?: number;
  maxPrice?: number;
  materials?: string[];
  colors?: string[];
  inStockOnly?: boolean;
  readyToShipOnly?: boolean;
  sortBy?: "featured" | "price-asc" | "price-desc" | "rating" | "newest";
  page?: number;
  limit?: number;
}
