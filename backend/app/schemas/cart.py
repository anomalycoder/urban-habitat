from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class CartItemAdd(BaseModel):
    productId: str
    variantId: str
    quantity: int = Field(1, ge=1)


class CartItemUpdate(BaseModel):
    quantity: int = Field(..., ge=0)


class CartItemResponse(BaseModel):
    productId: str
    variantId: str
    title: str
    slug: str
    colorName: str
    hexColor: str
    fabricName: str
    unitPrice: float
    quantity: int
    thumbnail: str
    dimensions: Dict[str, Any]
    requiresFreight: bool
    sellerName: str


class CartResponse(BaseModel):
    id: str
    items: List[CartItemResponse]
    subtotal: float
    itemsCount: int


class WishlistItemResponse(BaseModel):
    id: str
    productId: str
    title: str
    slug: str
    basePrice: float
    thumbnail: str


class WishlistResponse(BaseModel):
    id: str
    userId: str
    title: str
    items: List[WishlistItemResponse]
