from typing import Generator, Optional
from fastapi import Depends, Request, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.core.security import decode_token
from backend.app.models.user import User
from backend.app.core.exceptions import AuthenticationFailedException, PermissionDeniedException

security = HTTPBearer(auto_error=False)


def get_current_user(
    request: Request,
    db: Session = Depends(get_db),
    bearer: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> User:
    token = None
    # 1. Prefer HttpOnly secure cookie
    if "access_token" in request.cookies:
        token = request.cookies.get("access_token")
    # 2. Fallback to Authorization: Bearer <token>
    elif bearer:
        token = bearer.credentials

    if not token:
        raise AuthenticationFailedException("Authentication required.")

    payload = decode_token(token)
    if not payload or payload.get("type") != "access":
        raise AuthenticationFailedException("Invalid or expired session token.")

    user_id = payload.get("sub")
    if not user_id:
        raise AuthenticationFailedException("Corrupted token payload.")

    user = db.get(User, user_id)
    if not user:
        raise AuthenticationFailedException("User not found.")
    if not user.is_active:
        raise AuthenticationFailedException("User account is inactive.")

    return user


def get_optional_current_user(
    request: Request,
    db: Session = Depends(get_db),
    bearer: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> Optional[User]:
    token = None
    if "access_token" in request.cookies:
        token = request.cookies.get("access_token")
    elif bearer:
        token = bearer.credentials

    if not token:
        return None

    payload = decode_token(token)
    if not payload or payload.get("type") != "access":
        return None

    user_id = payload.get("sub")
    if not user_id:
        return None

    user = db.get(User, user_id)
    if not user or not user.is_active:
        return None
    return user


def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    return current_user


def get_current_seller(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in ["seller", "admin", "superadmin"]:
        raise PermissionDeniedException("Seller portal access requires artisan/vendor role.")
    return current_user


def get_current_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in ["admin", "superadmin"]:
        raise PermissionDeniedException("Administrative privileges required.")
    return current_user
