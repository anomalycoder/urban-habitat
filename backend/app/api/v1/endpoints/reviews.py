from typing import Any
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from backend.app.api.deps import get_db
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
) -> Any:
    return ReviewService.add_review(db, review_in)


@router.post("/{review_id}/reply")
def reply_to_review(
    review_id: str,
    payload: ReviewReply,
    db: Session = Depends(get_db),
) -> Any:
    success = ReviewService.reply(db, review_id, payload.reply)
    return {"success": success, "reply": payload.reply}
