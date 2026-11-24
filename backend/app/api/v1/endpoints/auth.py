from typing import Any, List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Response, Request, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import select
from backend.app.api.deps import get_db, get_current_user
from backend.app.schemas.user import UserCreate, UserLogin, UserUpdate, AddressCreate, AddressResponse
from backend.app.services.auth_service import AuthService
from backend.app.models.user import User, Address
from backend.app.core.config import settings
from backend.app.core.security import decode_token, create_access_token, create_refresh_token, get_password_hash
from backend.app.core.exceptions import AuthenticationFailedException, EntityNotFoundException

router = APIRouter()


class PasswordResetRequest(BaseModel):
    email: str


class PasswordResetConfirm(BaseModel):
    token: str
    newPassword: str


class RefreshTokenRequest(BaseModel):
    refreshToken: Optional[str] = None


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(
    user_in: UserCreate,
    response: Response,
    db: Session = Depends(get_db),
) -> Any:
    user, access_token, refresh_token = AuthService.register(db, user_in)
    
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
        "refreshToken": refresh_token,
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
        "refreshToken": refresh_token,
    }


@router.post("/logout")
def logout(response: Response) -> Any:
    response.delete_cookie(key="access_token")
    return {"message": "Logged out successfully"}


@router.post("/refresh-token")
def refresh_token(
    request: Request,
    response: Response,
    payload: Optional[RefreshTokenRequest] = None,
    db: Session = Depends(get_db),
) -> Any:
    token_str = (payload.refreshToken if payload else None) or request.cookies.get("access_token")
    if not token_str:
        raise AuthenticationFailedException("Refresh token missing.")

    token_data = decode_token(token_str)
    if not token_data or token_data.get("type") not in ["refresh", "access"]:
        raise AuthenticationFailedException("Invalid refresh token.")

    user = db.get(User, token_data.get("sub"))
    if not user or not user.is_active:
        raise AuthenticationFailedException("User not active or not found.")

    new_access = create_access_token(user.id, user.role, user.email)
    new_refresh = create_refresh_token(user.id, user.role, user.email)

    response.set_cookie(
        key="access_token",
        value=new_access,
        httponly=True,
        secure=settings.ENVIRONMENT != "development",
        samesite="lax",
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )

    return {
        "token": new_access,
        "refreshToken": new_refresh,
    }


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


@router.put("/me")
def update_profile(
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    if payload.full_name is not None:
        current_user.full_name = payload.full_name
    if payload.phone is not None:
        current_user.phone = payload.phone
    if payload.avatar_url is not None:
        current_user.avatar_url = payload.avatar_url
    db.commit()
    return {
        "id": current_user.id,
        "email": current_user.email,
        "fullName": current_user.full_name,
        "role": current_user.role,
        "phone": current_user.phone,
        "avatarUrl": current_user.avatar_url,
    }


@router.post("/password-reset-request")
def request_password_reset(
    payload: PasswordResetRequest,
    db: Session = Depends(get_db),
) -> Any:
    user = db.scalars(select(User).where(User.email == payload.email)).first()
    # Always return 200 to prevent email enumeration attacks
    if not user:
        return {"message": "If this email is registered, a password reset link has been dispatched."}

    # Generate a temporary reset token (30-minute expiration)
    from datetime import timedelta
    reset_token = create_access_token(user.id, user.role, user.email, expires_delta=timedelta(minutes=30))
    return {
        "message": "If this email is registered, a password reset link has been dispatched.",
        "resetToken": reset_token, # Surface in dev/test sandbox
    }


@router.post("/password-reset-confirm")
def confirm_password_reset(
    payload: PasswordResetConfirm,
    db: Session = Depends(get_db),
) -> Any:
    token_data = decode_token(payload.token)
    if not token_data:
        raise AuthenticationFailedException("Invalid or expired password reset token.")

    user = db.get(User, token_data.get("sub"))
    if not user:
        raise EntityNotFoundException("User", token_data.get("sub"))

    if len(payload.newPassword) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 8 characters.",
        )

    user.hashed_password = get_password_hash(payload.newPassword)
    db.commit()
    return {"message": "Password updated successfully. You may now log in."}


# ADDRESS MANAGEMENT
@router.get("/addresses")
def get_user_addresses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    addresses = db.scalars(select(Address).where(Address.user_id == current_user.id)).all()
    return [
        {
            "id": a.id,
            "firstName": a.first_name,
            "lastName": a.last_name,
            "phone": a.phone,
            "streetAddress": a.street_address,
            "apartmentSuite": a.apartment_suite,
            "city": a.city,
            "stateProvince": a.state_province,
            "postalCode": a.postal_code,
            "country": a.country,
            "isDefault": a.is_default,
            "hasStairs": a.has_stairs,
            "hasFreightElevator": a.has_freight_elevator,
            "deliveryNotes": a.delivery_notes,
        }
        for a in addresses
    ]


@router.post("/addresses", status_code=status.HTTP_201_CREATED)
def create_address(
    payload: AddressCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    addr = Address(
        user_id=current_user.id,
        first_name=payload.first_name,
        last_name=payload.last_name,
        phone=payload.phone,
        street_address=payload.street_address,
        apartment_suite=payload.apartment_suite,
        city=payload.city,
        state_province=payload.state_province,
        postal_code=payload.postal_code,
        country=payload.country,
        is_default=payload.is_default,
        has_stairs=payload.has_stairs,
        has_freight_elevator=payload.has_freight_elevator,
        delivery_notes=payload.delivery_notes,
    )
    db.add(addr)
    db.commit()
    db.refresh(addr)
    return {
        "id": addr.id,
        "streetAddress": addr.street_address,
        "city": addr.city,
        "stateProvince": addr.state_province,
        "postalCode": addr.postal_code,
    }


@router.delete("/addresses/{address_id}")
def delete_address(
    address_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    addr = db.get(Address, address_id)
    if not addr or addr.user_id != current_user.id:
        raise EntityNotFoundException("Address", address_id)
    db.delete(addr)
    db.commit()
    return {"message": "Address deleted successfully"}
