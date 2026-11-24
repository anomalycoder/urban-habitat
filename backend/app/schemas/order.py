from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class ShippingAddressSchema(BaseModel):
    firstName: str
    lastName: str
    email: str
    phone: str
    streetAddress: str
    apartmentSuite: Optional[str] = None
    city: str
    stateProvince: str
    postalCode: str
    country: str = "United States"
    hasStairs: bool = False
    hasFreightElevator: bool = False
    deliveryNotes: Optional[str] = None


class OrderItemRequest(BaseModel):
    productId: str
    variantId: str
    title: str
    colorName: str
    thumbnail: str
    unitPrice: float
    quantity: int
    sellerId: Optional[str] = None


class OrderItemResponse(BaseModel):
    id: str
    productId: str
    variantId: str
    title: str
    colorName: str
    thumbnail: str
    unitPrice: float
    quantity: int
    totalPrice: float
    sellerId: str


class OrderCreateRequest(BaseModel):
    customerId: Optional[str] = None
    customerName: str
    customerEmail: str
    items: List[OrderItemRequest]
    subtotal: float
    shippingFee: float
    taxAmount: float
    discountAmount: float = 0.0
    totalAmount: float
    deliveryTier: str = "room_of_choice" # curbside, room_of_choice, white_glove
    shippingAddress: ShippingAddressSchema
    paymentToken: Optional[str] = "tok_simulated"
    couponCode: Optional[str] = None


class OrderResponse(BaseModel):
    id: str
    orderNumber: str
    customerId: Optional[str] = None
    customerName: str
    customerEmail: str
    status: str
    items: List[OrderItemResponse]
    subtotal: float
    shippingFee: float
    taxAmount: float
    discountAmount: float
    totalAmount: float
    deliveryTier: str
    shippingAddress: Dict[str, Any]
    trackingNumber: Optional[str] = None
    freightCarrier: Optional[str] = None
    deliveryAppointmentWindow: Optional[str] = None
    createdAt: str


class OrderStatusUpdate(BaseModel):
    status: str
    notes: Optional[str] = None


class DeliveryOptionResponse(BaseModel):
    id: str
    title: str
    price: float
    freeThreshold: Optional[float] = None
    description: str
    estimatedBusinessDays: str
