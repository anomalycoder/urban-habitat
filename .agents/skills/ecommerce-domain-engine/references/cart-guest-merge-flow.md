# Guest Cart to Account Merging Protocol

## Workflow & Algorithm
1. **Unauthenticated Browsing**:
   - Client stores items in `localStorage` under `furniview_cart_storage`.
   - Each item specifies: `variantId`, `productId`, `quantity`, `customizationOptions`.
2. **Customer Authentication (Login / Register)**:
   - Client sends its local cart items in the auth payload or immediately triggers `POST /api/v1/cart/merge`.
   - The backend checks existing database cart items for the authenticated `user_id`.
3. **Merge Logic**:
   - For every incoming guest item:
     - If the `variantId` already exists in the user's DB cart, add the quantities together (capped at maximum available inventory).
     - If the `variantId` is new, insert a new `cart_item` record associated with `user_id`.
   - Flush the local storage cart and return the unified synchronized cart state.

```python
async def merge_guest_cart(user_id: str, guest_items: list[CartItemIn], db: AsyncSession) -> Cart:
    db_cart = await get_or_create_user_cart(user_id, db)
    
    existing_items_map = {item.variant_id: item for item in db_cart.items}
    
    for g_item in guest_items:
        if g_item.variant_id in existing_items_map:
            existing_items_map[g_item.variant_id].quantity += g_item.quantity
        else:
            db_cart.items.append(
                CartItem(
                    cart_id=db_cart.id,
                    variant_id=g_item.variant_id,
                    quantity=g_item.quantity
                )
            )
            
    await db.commit()
    await db.refresh(db_cart)
    return db_cart
```
