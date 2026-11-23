# Token Lifecycle, Cookies & Password Hashing

## 1. Argon2id Configuration
```python
from passlib.context import CryptContext

pwd_context = CryptContext(
    schemes=["argon2"],
    argon2__memory_cost=65536, # 64 MB memory cost
    argon2__time_cost=3,       # 3 iterations
    argon2__parallelism=4,     # 4 parallel threads
    deprecated="auto"
)
```

## 2. Cookie Security Configuration
- When setting authentication cookies in FastAPI:
  ```python
  response.set_cookie(
      key="furniview_session",
      value=token,
      max_age=86400 * 7,    # 7 days
      httponly=True,        # INACCESSIBLE to document.cookie (prevents XSS theft)
      secure=True,          # HTTPS ONLY
      samesite="lax",       # Prevents CSRF on cross-site requests
      path="/",
  )
  ```
- Clear cookie upon logout:
  ```python
  response.delete_cookie(key="furniview_session", path="/")
  ```
