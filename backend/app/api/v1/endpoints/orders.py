from typing import Any, Optional, List
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.api.deps import get_db, get_current_user
from backend.app.schemas.order import OrderCreateRequest, OrderStatusUpdate
from backend.app.services.order_service import OrderService
from backend.app.models.user import User

router = APIRouter()


@router.post("", status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreateRequest,
    db: Session = Depends(get_db),
) -> Any:
    return OrderService.create_order(db, payload)


@router.get("")
def list_orders(
    customerId: Optional[str] = Query(None),
    db: Session = Depends(get_db),
) -> Any:
    if customerId:
        return OrderService.get_customer_orders(db, customerId)
    return OrderService.get_all_orders(db)


@router.get("/{order_id}")
def get_order_by_id(order_id: str, db: Session = Depends(get_db)) -> Any:
    order = OrderService.get_by_id(db, order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order '{order_id}' not found",
        )
    return order


@router.patch("/{order_id}/status")
def update_order_status(
    order_id: str,
    payload: OrderStatusUpdate,
    db: Session = Depends(get_db),
) -> Any:
    success = OrderService.update_status(db, order_id, payload.status, payload.notes)
    return {"success": success, "status": payload.status}


from pydantic import BaseModel


class OrderCancelRequest(BaseModel):
    reason: Optional[str] = None


@router.post("/{order_id}/cancel")
def cancel_order(
    order_id: str,
    payload: Optional[OrderCancelRequest] = None,
    db: Session = Depends(get_db),
) -> Any:
    reason = payload.reason if payload else None
    return OrderService.cancel_order(db, order_id, reason)


@router.get("/{order_id}/tracking")
def get_order_tracking(
    order_id: str,
    db: Session = Depends(get_db),
) -> Any:
    return OrderService.get_tracking_info(db, order_id)
