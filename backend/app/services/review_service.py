from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import select, desc
from backend.app.models.review import Review
from backend.app.models.product import Product
from backend.app.models.order import Order, OrderItem
from backend.app.schemas.review import ReviewCreate
from backend.app.core.exceptions import EntityNotFoundException


class ReviewService:
    @staticmethod
    def _format_review(r: Review) -> Dict[str, Any]:
        return {
            "id": r.id,
            "productId": r.product_id,
            "productTitle": r.product.title if r.product else "Furniture Piece",
            "authorName": r.author_name,
            "rating": r.rating,
            "date": r.created_at.strftime("%B %d, %Y") if hasattr(r.created_at, "strftime") else "Recently",
            "verifiedPurchase": r.verified_purchase,
            "title": r.title,
            "content": r.content,
            "roomPhotoUrl": r.room_photo_url,
            "sellerReply": r.seller_reply,
        }

    @classmethod
    def get_by_product_id(cls, db: Session, product_id: str) -> List[Dict[str, Any]]:
        reviews = db.scalars(
            select(Review).where(Review.product_id == product_id, Review.is_approved == True).order_by(desc(Review.created_at))
        ).all()
        return [cls._format_review(r) for r in reviews]

    @classmethod
    def add_review(cls, db: Session, review_in: ReviewCreate, user_id: Optional[str] = None) -> Dict[str, Any]:
        product = db.get(Product, review_in.productId)
        if not product:
            raise EntityNotFoundException("Product", review_in.productId)

        # Only genuine purchasers receive verified_purchase=True
        is_verified_buyer = False
        if user_id:
            purchased_order = db.scalars(
                select(Order)
                .join(OrderItem, OrderItem.order_id == Order.id)
                .where(
                    Order.user_id == user_id,
                    OrderItem.product_id == review_in.productId,
                    Order.status.notin_(["cancelled", "refunded", "pending_payment"]),
                )
            ).first()
            is_verified_buyer = purchased_order is not None

        review = Review(
            product_id=review_in.productId,
            user_id=user_id,
            author_name=review_in.authorName,
            rating=review_in.rating,
            title=review_in.title,
            content=review_in.content,
            room_photo_url=review_in.roomPhotoUrl,
            verified_purchase=is_verified_buyer,
            is_approved=True,
        )
        db.add(review)

        # Update product average rating and review count
        all_reviews = db.scalars(select(Review).where(Review.product_id == review_in.productId)).all()
        ratings = [r.rating for r in all_reviews] + [review_in.rating]
        product.review_count = len(ratings)
        product.rating = round(sum(ratings) / len(ratings), 1)

        db.commit()
        db.refresh(review)
        return cls._format_review(review)

    @classmethod
    def reply(cls, db: Session, review_id: str, reply_text: str) -> bool:
        review = db.get(Review, review_id)
        if not review:
            raise EntityNotFoundException("Review", review_id)
        review.seller_reply = reply_text
        db.commit()
        return True
