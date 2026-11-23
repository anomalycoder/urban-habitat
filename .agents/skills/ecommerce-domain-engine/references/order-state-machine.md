# Order State Machine & Transition Rules

## State Machine Definition
```
               +----------------+
               |     DRAFT      |
               +-------+--------+
                       | User clicks "Proceed to Checkout"
                       v
               +-------+--------+
               |PENDING_PAYMENT | (Inventory reserved for 15 min)
               +---+--------+---+
Payment Authorized |        | Payment Fails / Timeout
                   v        v
           +-------+--+  +--+-------+
           |   PAID   |  | CANCELLED | (Inventory reservation released)
           +-------+--+  +-----------+
                   | Order sent to Artisan / Warehouse
                   v
           +-------+--+
           |PROCESSING| (Crafting / Packaging)
           +-------+--+
                   | Carrier BOL (Bill of Lading) generated
                   v
      +------------+------------+
      |   FREIGHT_DISPATCHED    | (Tracking ID & Freight Line assigned)
      +------------+------------+
                   | Local hub schedules delivery window
                   v
      +------------+------------+
      |    OUT_FOR_DELIVERY     | (2-hour customer appointment window)
      +------------+------------+
                   | Signed Proof of Delivery (POD) uploaded
                   v
           +-------+---+
           | DELIVERED |
           +-------+---+
                   | 30-day trial expires without return request
                   v
           +-------+---+
           | COMPLETED |
           +-----------+
```

## State Transition Guards (Python)
```python
from enum import Enum
from app.core.exceptions import InvalidStateTransitionException

class OrderStatus(str, Enum):
    DRAFT = "draft"
    PENDING_PAYMENT = "pending_payment"
    PAID = "paid"
    PROCESSING = "processing"
    FREIGHT_DISPATCHED = "freight_dispatched"
    OUT_FOR_DELIVERY = "out_for_delivery"
    DELIVERED = "delivered"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"

VALID_TRANSITIONS = {
    OrderStatus.DRAFT: [OrderStatus.PENDING_PAYMENT, OrderStatus.CANCELLED],
    OrderStatus.PENDING_PAYMENT: [OrderStatus.PAID, OrderStatus.CANCELLED],
    OrderStatus.PAID: [OrderStatus.PROCESSING, OrderStatus.REFUNDED],
    OrderStatus.PROCESSING: [OrderStatus.FREIGHT_DISPATCHED, OrderStatus.REFUNDED],
    OrderStatus.FREIGHT_DISPATCHED: [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.REFUNDED],
    OrderStatus.OUT_FOR_DELIVERY: [OrderStatus.DELIVERED],
    OrderStatus.DELIVERED: [OrderStatus.COMPLETED, OrderStatus.REFUNDED],
    OrderStatus.COMPLETED: [],
    OrderStatus.CANCELLED: [],
    OrderStatus.REFUNDED: [],
}

def transition_order(order: Order, target_status: OrderStatus):
    allowed = VALID_TRANSITIONS.get(order.status, [])
    if target_status not in allowed:
        raise InvalidStateTransitionException(
            f"Cannot transition order {order.id} from {order.status} to {target_status}."
        )
    order.status = target_status
```
