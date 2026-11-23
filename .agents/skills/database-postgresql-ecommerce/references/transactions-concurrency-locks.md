# Transactions, ACID Isolation & Row Locks

## 1. Concurrency Control: Inventory Reservation
When a customer enters the checkout flow or authorizes payment, inventory must be reserved with an atomic row lock:

```python
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.inventory import Inventory
from app.core.exceptions import OutOfStockException

async def reserve_inventory(session: AsyncSession, variant_id: str, quantity: int):
    # Acquire row-level lock
    stmt = (
        select(Inventory)
        .where(Inventory.variant_id == variant_id)
        .with_for_update() # SELECT ... FOR UPDATE
    )
    result = await session.execute(stmt)
    inventory = result.scalar_one_or_none()

    if not inventory:
        raise OutOfStockException("Item not found in inventory")

    available_stock = inventory.stock_quantity - inventory.reserved_quantity
    if available_stock < quantity:
        raise OutOfStockException(
            f"Only {available_stock} units available in stock. Cannot reserve {quantity}."
        )

    # Atomically increment reserved quantity
    inventory.reserved_quantity += quantity
    await session.flush()
```

## 2. Reservation Timeout Worker
If a customer abandons checkout without paying within 15 minutes, a periodic task releases the hold:

```sql
UPDATE inventory
SET reserved_quantity = reserved_quantity - reservation.quantity
FROM checkout_reservations reservation
WHERE inventory.variant_id = reservation.variant_id
  AND reservation.status = 'active'
  AND reservation.expires_at < NOW();
```
