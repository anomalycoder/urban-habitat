# Inventory Reservation & Stock Allocation Model

## Architecture
To prevent race conditions and overselling of bespoke furniture (which often has low batch availability):

1. **Reservation Hold**:
   - When a user enters `/checkout` and initializes the payment intent, an atomic reservation entry is created in `inventory_reservations`:
   ```sql
   INSERT INTO inventory_reservations (variant_id, quantity, user_id, session_id, expires_at)
   VALUES (:variant_id, :qty, :user_id, :session_id, NOW() + INTERVAL '15 minutes');
   ```
   - Available stock query:
   ```sql
   SELECT (stock_quantity - COALESCE(SUM(r.quantity), 0)) as available_to_sell
   FROM inventory i
   LEFT JOIN inventory_reservations r 
     ON i.variant_id = r.variant_id AND r.expires_at > NOW() AND r.status = 'active'
   WHERE i.variant_id = :variant_id
   GROUP BY i.variant_id, i.stock_quantity;
   ```

2. **Order Finalization**:
   - When Stripe sends `payment_intent.succeeded`, the reservation status changes to `'fulfilled'`, and `stock_quantity` is permanently decremented:
   ```sql
   UPDATE inventory 
   SET stock_quantity = stock_quantity - :qty 
   WHERE variant_id = :variant_id;
   ```

3. **Abandonment Release**:
   - If user leaves without paying or card is declined, the reservation expires after 15 minutes. The cron worker marks expired reservations as `'expired'`, returning stock to available-to-sell.
