from typing import Optional, List, Dict, Any
from sqlalchemy import String, Float, Integer, Boolean, ForeignKey, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.app.database.base import Base, TimestampMixin, UUIDMixin


class Category(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "categories"

    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    room_category: Mapped[str] = mapped_column(String(64), nullable=False) # 'living', 'dining', etc.
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)


class Collection(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "collections"

    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    hero_image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    is_curated: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class Product(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "products"

    seller_id: Mapped[str] = mapped_column(String(36), ForeignKey("seller_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    tagline: Mapped[str] = mapped_column(String(500), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    base_price: Mapped[float] = mapped_column(Float, nullable=False, index=True)
    original_price: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    room_category: Mapped[str] = mapped_column(String(64), nullable=False, index=True) # living, dining, bedroom, office, outdoor, entryway
    category: Mapped[str] = mapped_column(String(64), nullable=False, index=True) # sofas, chairs, tables, storage, beds, lighting, decor
    
    # JSONB / JSON Structured Specs
    collections_json: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    dimensions_json: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)
    materials_json: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)
    badges_json: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    
    rating: Mapped[float] = mapped_column(Float, default=5.0, nullable=False)
    review_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_customizable: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    lead_time_weeks: Mapped[int] = mapped_column(Integer, default=2, nullable=False)
    requires_freight: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, index=True, nullable=False)
    is_approved: Mapped[bool] = mapped_column(Boolean, default=False, index=True, nullable=False)
    rejection_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    seller = relationship("SellerProfile", back_populates="products")
    variants = relationship("ProductVariant", back_populates="product", cascade="all, delete-orphan", lazy="selectin")
    images = relationship("ProductImage", back_populates="product", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="product", cascade="all, delete-orphan")


class ProductVariant(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "product_variants"

    product_id: Mapped[str] = mapped_column(String(36), ForeignKey("products.id", ondelete="CASCADE"), nullable=False, index=True)
    sku: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    color_name: Mapped[str] = mapped_column(String(100), nullable=False)
    hex_color: Mapped[str] = mapped_column(String(16), nullable=False)
    fabric_name: Mapped[str] = mapped_column(String(150), nullable=False)
    price_adjustment: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    stock_quantity: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    reserved_quantity: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    images_json: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    is_available: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Relationships
    product = relationship("Product", back_populates="variants")
    stock_reservations = relationship("StockReservation", back_populates="variant", cascade="all, delete-orphan")
    stock_movements = relationship("StockMovement", back_populates="variant", cascade="all, delete-orphan")


class ProductImage(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "product_images"

    product_id: Mapped[str] = mapped_column(String(36), ForeignKey("products.id", ondelete="CASCADE"), nullable=False, index=True)
    variant_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("product_variants.id", ondelete="SET NULL"), nullable=True)
    image_type: Mapped[str] = mapped_column(String(32), default="hero", nullable=False) # hero, roomContext, textureCloseUp, alternateAngle, dimensionDiagram
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    alt_text: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    product = relationship("Product", back_populates="images")
