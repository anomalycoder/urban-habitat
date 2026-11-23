# Background Tasks & Redis Caching Strategy

## 1. Redis Async Caching Decorator
```python
import json
import redis.asyncio as redis
from functools import wraps
from app.core.config import settings

redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)

def cache_json(ttl_seconds: int = 300, key_prefix: str = "cache"):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            cache_key = f"{key_prefix}:{func.__name__}:{json.dumps(kwargs, sort_keys=True)}"
            cached_value = await redis_client.get(cache_key)
            if cached_value:
                return json.loads(cached_value)

            result = await func(*args, **kwargs)
            await redis_client.setex(cache_key, ttl_seconds, json.dumps(result))
            return result
        return wrapper
    return decorator
```

## 2. Non-Blocking Background Job Dispatch
```python
from fastapi import BackgroundTasks

async def send_order_confirmation_email(order_id: str, recipient_email: str):
    # Call external transactional email API (e.g. Resend / SendGrid)
    ...

@router.post("/orders/{order_id}/finalize")
async def finalize_order(order_id: str, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    order = await OrderService.confirm_order(order_id, db)
    background_tasks.add_task(send_order_confirmation_email, order.id, order.customer_email)
    return {"message": "Order confirmed and email queued"}
```
