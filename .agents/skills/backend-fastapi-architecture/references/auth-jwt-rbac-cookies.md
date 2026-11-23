# Authentication, JWT, RBAC & Secure Cookies

## 1. Password Hashing with Argon2id
```python
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)
```

## 2. JWT Generation & Secure Cookie Injection
```python
from datetime import datetime, timedelta
from jose import jwt
from fastapi import Response
from app.core.config import settings

def create_access_token(subject: str, role: str) -> str:
    expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = {"sub": subject, "role": role, "exp": expire}
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm="HS256")

def set_auth_cookie(response: Response, token: str):
    response.set_cookie(
        key="access_token",
        value=f"Bearer {token}",
        httponly=True,
        secure=True,         # Transmitted over HTTPS only
        samesite="lax",      # Protects against CSRF while permitting top-level navigation
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )
```

## 3. Role-Based Access Control (RBAC) Dependency
```python
from enum import Enum
from fastapi import Depends, HTTPException, status
from app.api.deps import get_current_user
from app.models.user import User

class Role(str, Enum):
    CUSTOMER = "customer"
    SELLER = "seller"
    ADMIN = "admin"

class RequireRole:
    def __init__(self, allowed_roles: list[Role]):
        self.allowed_roles = allowed_roles

    def __call__(self, current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions for this operation",
            )
        return current_user
```
