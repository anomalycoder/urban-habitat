from typing import Optional, List, Dict, Any, Union
from datetime import datetime
from pydantic import BaseModel, Field


class SpatialDimensionsSchema(BaseModel):
    unit: str = "in" # 'in' or 'cm'
    width: float
    depth: float
    height: float
    weightLbs: float
    seatHeight: Optional[float] = None
    seatDepth: Optional[float] = None
    armHeight: Optional[float] = None
    minDoorwayWidth: float = 32.0
    boxDimensions: Optional[Dict[str, float]] = None


class MaterialSpecificationSchema(BaseModel):
    primaryMaterial: str
    secondaryMaterial: Optional[str] = None
    upholsteryComposition: Optional[str] = None
    martindaleRubCount: Optional[int] = None
    woodFinish: Optional[str] = None
    joinery: Optional[str] = None
    sustainabilityCert: Optional[str] = None


class VariantImagesSchema(BaseModel):
    hero: str
    roomContext: Optional[str] = None
    textureCloseUp: Optional[str] = None
    alternateAngle: Optional[str] = None
    dimensionDiagram: Optional[str] = None


class ProductVariantCreate(BaseModel):
    sku: str
    colorName: str
    hexColor: str
    fabricName: str
    priceAdjustment: float = 0.0
    stockQuantity: int = 10
    images: Dict[str, str] = Field(default_factory=dict)


class ProductVariantResponse(BaseModel):
    id: str
    sku: str
    colorName: str
    hexColor: str
    fabricName: str
    priceAdjustment: float
    stockQuantity: int
    reservedQuantity: int = 0
    images: Dict[str, str] = Field(default_factory=dict)
    model_config = {"from_attributes": True}


class ProductCreate(BaseModel):
    title: str
    tagline: str
    description: str
    basePrice: float
    originalPrice: Optional[float] = None
    roomCategory: str # living, dining, bedroom, office, outdoor, entryway
    category: str # sofas, chairs, tables, storage, beds, lighting, decor
    collections: List[str] = Field(default_factory=list)
    dimensions: SpatialDimensionsSchema
    materials: MaterialSpecificationSchema
    variants: List[ProductVariantCreate] = Field(default_factory=list)
    badges: List[str] = Field(default_factory=list)
    isCustomizable: bool = False
    leadTimeWeeks: int = 2
    requiresFreight: bool = True


class ProductUpdate(BaseModel):
    title: Optional[str] = None
    tagline: Optional[str] = None
    description: Optional[str] = None
    basePrice: Optional[float] = None
    originalPrice: Optional[float] = None
    roomCategory: Optional[str] = None
    category: Optional[str] = None
    collections: Optional[List[str]] = None
    dimensions: Optional[SpatialDimensionsSchema] = None
    materials: Optional[MaterialSpecificationSchema] = None
    badges: Optional[List[str]] = None
    isCustomizable: Optional[bool] = None
    leadTimeWeeks: Optional[int] = None
    requiresFreight: Optional[bool] = None
    isActive: Optional[bool] = None


class ProductResponse(BaseModel):
    id: str
    sellerId: str
    sellerName: str
    sellerRating: float = 5.0
    title: str
    slug: str
    tagline: str
    description: str
    basePrice: float
    originalPrice: Optional[float] = None
    roomCategory: str
    category: str
    collections: List[str] = Field(default_factory=list)
    dimensions: Dict[str, Any]
    materials: Dict[str, Any]
    variants: List[ProductVariantResponse] = Field(default_factory=list)
    badges: List[str] = Field(default_factory=list)
    rating: float = 5.0
    reviewCount: int = 0
    isCustomizable: bool = False
    leadTimeWeeks: int = 2
    requiresFreight: bool = True
    isActive: bool = True
    isApproved: bool = True
    createdAt: str


class ProductListResponse(BaseModel):
    items: List[ProductResponse]
    total: int
    page: int = 1
    totalPages: int = 1


class ProductFiltersSchema(BaseModel):
    searchQuery: Optional[str] = None
    roomCategory: Optional[str] = None
    category: Optional[str] = None
    collection: Optional[str] = None
    minPrice: Optional[float] = None
    maxPrice: Optional[float] = None
    materials: Optional[List[str]] = None
    colors: Optional[List[str]] = None
    inStockOnly: Optional[bool] = False
    readyToShipOnly: Optional[bool] = False
    sortBy: Optional[str] = "featured" # featured, price-asc, price-desc, rating, newest
    page: int = 1
    limit: int = 20
