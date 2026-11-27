from typing import Any, Optional
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from backend.app.api.deps import get_db, get_optional_current_user, get_current_seller
from backend.app.models.user import User
from backend.app.models.review import Review
from backend.app.models.product import Product
from backend.app.core.exceptions import PermissionDeniedException, EntityNotFoundException
from backend.app.schemas.review import ReviewCreate, ReviewReply
from backend.app.services.review_service import ReviewService

router = APIRouter()


@router.get("/products/{product_id}")
def get_product_reviews(product_id: str, db: Session = Depends(get_db)) -> Any:
    return ReviewService.get_by_product_id(db, product_id)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_review(
    review_in: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    return ReviewService.add_review(db, review_in, user_id=current_user.id if current_user else None)


@router.post("/{review_id}/reply")
def reply_to_review(
    review_id: str,
    payload: ReviewReply,
    db: Session = Depends(get_db),
    current_seller: User = Depends(get_current_seller),
) -> Any:
    review = db.get(Review, review_id)
    if not review:
        raise EntityNotFoundException("Review", review_id)
    if current_seller.role not in ["admin", "superadmin"]:
        product = db.get(Product, review.product_id)
        seller_id = getattr(current_seller.seller_profile, "id", None)
        if not product or product.seller_id != seller_id:
            raise PermissionDeniedException("Access denied: Only the workshop owner or admin can reply to this review.")
    success = ReviewService.reply(db, review_id, payload.reply)
    return {"success": success, "reply": payload.reply}
