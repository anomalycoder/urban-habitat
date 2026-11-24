from typing import Optional
from pydantic import BaseModel, Field


class ReviewCreate(BaseModel):
    productId: str
    productTitle: str
    authorName: str
    rating: int = Field(..., ge=1, le=5)
    title: str
    content: str
    roomPhotoUrl: Optional[str] = None


class ReviewReply(BaseModel):
    reply: str


class ReviewResponse(BaseModel):
    id: str
    productId: str
    productTitle: str
    authorName: str
    rating: int
    date: str
    verifiedPurchase: bool = True
    title: str
    content: str
    roomPhotoUrl: Optional[str] = None
    sellerReply: Optional[str] = None
