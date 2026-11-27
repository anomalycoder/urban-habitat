from typing import Any, Optional
from fastapi import APIRouter, Depends, Query, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from backend.app.api.deps import get_db, get_current_user, get_optional_current_user
from backend.app.schemas.order import OrderCreateRequest, OrderStatusUpdate
from backend.app.services.order_service import OrderService
from backend.app.models.user import User
from backend.app.models.order import Order
from backend.app.core.exceptions import PermissionDeniedException, EntityNotFoundException

router = APIRouter()


class OrderCancelRequest(BaseModel):
    reason: Optional[str] = None


class OrderReturnRequest(BaseModel):
    reason: Optional[str] = None


@router.post("", status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreateRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    user_id = current_user.id if current_user else payload.customerId
    return OrderService.create_order(db, payload, user_id=user_id)


@router.get("/me")
def list_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    return OrderService.get_customer_orders(db, current_user.id)


@router.get("")
def list_orders(
    customerId: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    if customerId:
        if current_user.role not in ["admin", "superadmin"] and current_user.id != customerId:
            raise PermissionDeniedException("Access denied to another customer's orders.")
        return OrderService.get_customer_orders(db, customerId)
    if current_user.role in ["admin", "superadmin"]:
        return OrderService.get_all_orders(db)
    return OrderService.get_customer_orders(db, current_user.id)


@router.get("/{order_id}")
def get_order_by_id(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    order = OrderService.get_by_id(db, order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order '{order_id}' not found",
        )
    if current_user.role not in ["admin", "superadmin"] and order.get("customerId") != current_user.id:
        raise PermissionDeniedException("Access denied.")
    return order


@router.patch("/{order_id}/status")
def update_order_status(
    order_id: str,
    payload: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    order_model = db.get(Order, order_id)
    if not order_model:
        raise EntityNotFoundException("Order", order_id)

    if current_user.role not in ["admin", "superadmin"]:
        if current_user.role == "seller" and current_user.seller_profile:
            seller_id = current_user.seller_profile.id
            owns_item = any(it.seller_id == seller_id for it in order_model.items)
            if not owns_item:
                raise PermissionDeniedException("Access denied: Order does not belong to your workshop.")
        else:
            raise PermissionDeniedException("Access denied: Insufficient permissions to update order status.")

    success = OrderService.update_status(db, order_id, payload.status, payload.notes)
    return {"success": success, "status": payload.status}


@router.post("/{order_id}/cancel")
def cancel_order(
    order_id: str,
    payload: Optional[OrderCancelRequest] = None,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    order_model = db.get(Order, order_id)
    if not order_model:
        raise EntityNotFoundException("Order", order_id)
    if order_model.user_id:
        if not current_user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Authentication required to cancel a registered customer order.",
            )
        if current_user.role not in ["admin", "superadmin"] and order_model.user_id != current_user.id:
            raise PermissionDeniedException("Access denied: Cannot cancel another customer's order.")
    reason = payload.reason if payload else None
    return OrderService.cancel_order(db, order_id, reason)


@router.post("/{order_id}/return")
def request_order_return(
    order_id: str,
    payload: Optional[OrderReturnRequest] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    order_model = db.get(Order, order_id)
    if not order_model:
        raise EntityNotFoundException("Order", order_id)
    if current_user.role not in ["admin", "superadmin"] and order_model.user_id != current_user.id:
        raise PermissionDeniedException("Access denied: Cannot request return for another customer's order.")
    reason = payload.reason if payload else None
    return OrderService.request_return(db, order_id, reason)


@router.get("/{order_id}/invoice")
def get_order_invoice(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    order = OrderService.get_by_id(db, order_id)
    if not order:
        raise EntityNotFoundException("Order", order_id)
    if current_user.role not in ["admin", "superadmin"] and order.get("customerId") != current_user.id:
        raise PermissionDeniedException("Access denied to invoice.")
    return {
        "invoiceNumber": f"INV-{order['orderNumber']}",
        "issuedAt": order["createdAt"],
        "orderNumber": order["orderNumber"],
        "customerName": order["customerName"],
        "customerEmail": order["customerEmail"],
        "shippingAddress": order["shippingAddress"],
        "items": order["items"],
        "subtotal": order["subtotal"],
        "discountAmount": order["discountAmount"],
        "shippingFee": order["shippingFee"],
        "taxAmount": order["taxAmount"],
        "totalAmount": order["totalAmount"],
        "status": order["status"],
    }


@router.get("/{order_id}/tracking")
def get_order_tracking(
    order_id: str,
    db: Session = Depends(get_db),
) -> Any:
    return OrderService.get_tracking_info(db, order_id)
