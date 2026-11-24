from typing import Optional, List, Dict, Any
from sqlalchemy import String, Float, Integer, ForeignKey, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.app.database.base import Base, TimestampMixin, UUIDMixin


class Order(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "orders"

    order_number: Mapped[str] = mapped_column(String(32), unique=True, index=True, nullable=False)
    user_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    customer_name: Mapped[str] = mapped_column(String(150), nullable=False)
    customer_email: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    customer_phone: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    
    # State Machine: pending_payment -> paid -> processing -> freight_dispatched -> out_for_delivery -> delivered
    status: Mapped[str] = mapped_column(String(32), default="pending_payment", index=True, nullable=False)
    
    # Monetary amounts (calculated server-side)
    subtotal: Mapped[float] = mapped_column(Float, nullable=False)
    shipping_fee: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    tax_amount: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    discount_amount: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    total_amount: Mapped[float] = mapped_column(Float, nullable=False)
    
    # White-Glove / Freight Logistics
    delivery_tier: Mapped[str] = mapped_column(String(32), default="room_of_choice", nullable=False) # curbside, room_of_choice, white_glove
    shipping_address_json: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)
    stripe_payment_intent_id: Mapped[Optional[str]] = mapped_column(String(128), unique=True, nullable=True)
    tracking_number: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    freight_carrier: Mapped[Optional[str]] = mapped_column(String(100), default="CEVA Logistics White-Glove", nullable=True)
    delivery_appointment_window: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    white_glove_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan", lazy="selectin")
    status_history = relationship("OrderStatusHistory", back_populates="order", cascade="all, delete-orphan", lazy="selectin")
    shipments = relationship("Shipment", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "order_items"

    order_id: Mapped[str] = mapped_column(String(36), ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, index=True)
    product_id: Mapped[str] = mapped_column(String(36), ForeignKey("products.id"), nullable=False)
    variant_id: Mapped[str] = mapped_column(String(36), ForeignKey("product_variants.id"), nullable=False)
    seller_id: Mapped[str] = mapped_column(String(36), ForeignKey("seller_profiles.id"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    color_name: Mapped[str] = mapped_column(String(100), nullable=False)
    thumbnail_url: Mapped[str] = mapped_column(String(500), nullable=False)
    unit_price: Mapped[float] = mapped_column(Float, nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    total_price: Mapped[float] = mapped_column(Float, nullable=False)

    order = relationship("Order", back_populates="items")


class OrderStatusHistory(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "order_status_history"

    order_id: Mapped[str] = mapped_column(String(36), ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, index=True)
    from_status: Mapped[str] = mapped_column(String(32), nullable=False)
    to_status: Mapped[str] = mapped_column(String(32), nullable=False)
    changed_by_user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    order = relationship("Order", back_populates="status_history")


class Shipment(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "shipments"

    order_id: Mapped[str] = mapped_column(String(36), ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, index=True)
    seller_id: Mapped[str] = mapped_column(String(36), ForeignKey("seller_profiles.id"), nullable=False)
    carrier_name: Mapped[str] = mapped_column(String(100), default="CEVA Logistics White-Glove", nullable=False)
    tracking_number: Mapped[str] = mapped_column(String(64), nullable=False)
    bill_of_lading_number: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    estimated_delivery_date: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="label_created", nullable=False)

    order = relationship("Order", back_populates="shipments")
