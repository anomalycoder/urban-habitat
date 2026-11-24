from typing import Optional, List
from sqlalchemy import String, Float, Integer, Boolean, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.app.database.base import Base, TimestampMixin, UUIDMixin


class SellerProfile(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "seller_profiles"

    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    business_name: Mapped[str] = mapped_column(String(200), nullable=False)
    slug: Mapped[str] = mapped_column(String(200), unique=True, index=True, nullable=False)
    artisan_story: Mapped[str] = mapped_column(Text, nullable=False)
    workshop_location: Mapped[str] = mapped_column(String(200), nullable=False)
    established_year: Mapped[int] = mapped_column(Integer, default=2010, nullable=False)
    commission_rate: Mapped[float] = mapped_column(Float, default=0.15, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, index=True, nullable=False)
    payout_status: Mapped[str] = mapped_column(String(32), default="pending_review", nullable=False) # 'active', 'pending_review', 'suspended'
    stripe_connect_account_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    # Relationships
    user = relationship("User", back_populates="seller_profile")
    verification_documents = relationship("SellerVerification", back_populates="seller", uselist=False, cascade="all, delete-orphan")
    payouts = relationship("SellerPayout", back_populates="seller", cascade="all, delete-orphan")
    products = relationship("Product", back_populates="seller")


class SellerVerification(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "seller_verifications"

    seller_id: Mapped[str] = mapped_column(String(36), ForeignKey("seller_profiles.id", ondelete="CASCADE"), unique=True, nullable=False)
    business_registration_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    tax_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    proof_of_workshop_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    insurance_certificate_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="pending", nullable=False) # 'pending', 'approved', 'rejected'
    rejection_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    reviewed_by_user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    reviewed_at: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)

    seller = relationship("SellerProfile", back_populates="verification_documents")


class SellerPayout(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "seller_payouts"

    seller_id: Mapped[str] = mapped_column(String(36), ForeignKey("seller_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    order_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    gross_amount: Mapped[float] = mapped_column(Float, nullable=False)
    commission_amount: Mapped[float] = mapped_column(Float, nullable=False)
    net_payout_amount: Mapped[float] = mapped_column(Float, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="pending", nullable=False) # 'pending', 'processing', 'paid', 'failed'
    stripe_transfer_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    seller = relationship("SellerProfile", back_populates="payouts")
