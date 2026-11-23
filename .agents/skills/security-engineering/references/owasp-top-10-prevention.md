# OWASP Top 10 Defensive Implementation Guide

## 1. Injection (SQLi / Command Injection)
- **Rule**: All database access must use SQLAlchemy async statements with parameterized binding.
- **Prohibited**:
  ```python
  # NEVER DO THIS:
  await db.execute(f"SELECT * FROM products WHERE slug = '{slug}'")
  ```
- **Mandated**:
  ```python
  # ALWAYS DO THIS:
  stmt = select(Product).where(Product.slug == slug)
  result = await db.execute(stmt)
  ```

## 2. Broken Object Level Authorization (BOLA / IDOR)
- **Vulnerability**: Attacker changes `/api/v1/orders/1234` to `/api/v1/orders/1235` to view another customer's order.
- **Prevention**:
  ```python
  @router.get("/orders/{order_id}")
  async def get_order(order_id: UUID, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
      order = await OrderService.get_by_id(order_id, db)
      if not order:
          raise HTTPException(status_code=404, detail="Order not found")
      if order.user_id != current_user.id and current_user.role != "admin":
          raise HTTPException(status_code=403, detail="Forbidden access to this order")
      return order
  ```

## 3. Security Headers Middleware (FastAPI)
```python
from starlette.middleware.base import BaseHTTPMiddleware

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "img-src 'self' data: https://*.furniview.com https://*.stripe.com; "
            "script-src 'self' https://js.stripe.com; "
            "frame-src https://js.stripe.com; "
            "style-src 'self' 'unsafe-inline'; "
            "connect-src 'self' https://api.stripe.com https://*.furniview.com;"
        )
        return response
```
