from typing import Any
from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session
from backend.app.api.deps import get_db, get_current_user
from backend.app.schemas.user import UserCreate, UserLogin, UserResponse
from backend.app.services.auth_service import AuthService
from backend.app.models.user import User
from backend.app.core.config import settings

router = APIRouter()


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(
    user_in: UserCreate,
    response: Response,
    db: Session = Depends(get_db),
) -> Any:
    user, access_token, refresh_token = AuthService.register(db, user_in)
    
    # Set HttpOnly, Secure, SameSite=Lax cookie
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=settings.ENVIRONMENT != "development",
        samesite="lax",
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )
    
    return {
        "user": {
            "id": user.id,
            "email": user.email,
            "fullName": user.full_name,
            "role": user.role,
            "phone": user.phone,
            "avatarUrl": user.avatar_url,
            "sellerId": user.seller_profile.id if user.seller_profile else None,
            "createdAt": user.created_at.isoformat() if hasattr(user.created_at, "isoformat") else str(user.created_at),
        },
        "token": access_token,
    }


@router.post("/login")
def login(
    login_in: UserLogin,
    response: Response,
    db: Session = Depends(get_db),
) -> Any:
    user, access_token, refresh_token = AuthService.authenticate(
        db, login_in.email, login_in.password
    )

    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=settings.ENVIRONMENT != "development",
        samesite="lax",
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )

    return {
        "user": {
            "id": user.id,
            "email": user.email,
            "fullName": user.full_name,
            "role": user.role,
            "phone": user.phone,
            "avatarUrl": user.avatar_url,
            "sellerId": user.seller_profile.id if user.seller_profile else None,
            "createdAt": user.created_at.isoformat() if hasattr(user.created_at, "isoformat") else str(user.created_at),
        },
        "token": access_token,
    }


@router.post("/logout")
def logout(response: Response) -> Any:
    response.delete_cookie(key="access_token")
    return {"message": "Logged out successfully"}


@router.get("/me")
def get_current_user_profile(
    current_user: User = Depends(get_current_user),
) -> Any:
    return {
        "id": current_user.id,
        "email": current_user.email,
        "fullName": current_user.full_name,
        "role": current_user.role,
        "phone": current_user.phone,
        "avatarUrl": current_user.avatar_url,
        "sellerId": current_user.seller_profile.id if current_user.seller_profile else None,
        "createdAt": current_user.created_at.isoformat() if hasattr(current_user.created_at, "isoformat") else str(current_user.created_at),
    }
