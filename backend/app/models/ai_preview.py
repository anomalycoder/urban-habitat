from typing import Optional, Dict, Any
from sqlalchemy import String, ForeignKey, JSON, Text
from sqlalchemy.orm import Mapped, mapped_column
from backend.app.database.base import Base, TimestampMixin, UUIDMixin


class AIPreviewSession(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "ai_preview_sessions"

    user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    product_id: Mapped[str] = mapped_column(String(36), ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    room_image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    generated_image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="queued", nullable=False) # queued, processing, completed, failed
    prompt_applied: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    parameters_json: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
