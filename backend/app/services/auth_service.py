from typing import Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import select
from backend.app.models.user import User
from backend.app.models.seller import SellerProfile
from backend.app.schemas.user import UserCreate
from backend.app.core.security import get_password_hash, verify_password, create_access_token, create_refresh_token
from backend.app.core.exceptions import (
    AuthenticationFailedException,
    ConflictException,
    PermissionDeniedException,
    BadRequestException,
)

ALLOWED_PUBLIC_REGISTRATION_ROLES = {"customer", "seller"}


class AuthService:
    @staticmethod
    def register(db: Session, user_in: UserCreate) -> Tuple[User, str, str]:
        normalized_email = user_in.email.strip().lower()
        requested_role = (user_in.role or "customer").strip().lower()
        if requested_role not in ALLOWED_PUBLIC_REGISTRATION_ROLES:
            raise PermissionDeniedException(
                "Privileged accounts cannot be created via public registration."
            )

        if len(user_in.password) < 8:
            raise BadRequestException("Password must be at least 8 characters.")

        existing = db.scalars(select(User).where(User.email == normalized_email)).first()
        if existing:
            raise ConflictException(f"User with email '{normalized_email}' already exists.")

        hashed_pw = get_password_hash(user_in.password)
        user = User(
            email=normalized_email,
            hashed_password=hashed_pw,
            full_name=user_in.full_name.strip(),
            role=requested_role,
            phone=user_in.phone,
            avatar_url=user_in.avatar_url,
            is_active=True,
            is_verified=False,
        )
        db.add(user)
        db.flush()

        # If registering as a seller, auto-create a pending SellerProfile
        if requested_role == "seller":
            slug = user_in.full_name.lower().replace(" ", "-") + f"-{user.id[:6]}"
            seller = SellerProfile(
                user_id=user.id,
                business_name=f"{user_in.full_name.strip()}'s Workshop",
                slug=slug,
                artisan_story="Independent furniture maker and artisan.",
                workshop_location="Studio Workshop",
                established_year=2024,
                commission_rate=0.15,
                is_verified=False,
                payout_status="pending_review",
            )
            db.add(seller)
            db.flush()

        db.commit()
        db.refresh(user)

        access_token = create_access_token(user.id, user.role, user.email)
        refresh_token = create_refresh_token(user.id, user.role, user.email)
        return user, access_token, refresh_token

    @staticmethod
    def authenticate(db: Session, email: str, password: str) -> Tuple[User, str, str]:
        normalized_email = email.strip().lower()
        user = db.scalars(select(User).where(User.email == normalized_email)).first()
        if not user or not verify_password(password, user.hashed_password):
            raise AuthenticationFailedException("Invalid email or password.")
        if not user.is_active:
            raise AuthenticationFailedException("User account is inactive.")

        access_token = create_access_token(user.id, user.role, user.email)
        refresh_token = create_refresh_token(user.id, user.role, user.email)
        return user, access_token, refresh_token

    @staticmethod
    def get_user_by_id(db: Session, user_id: str) -> Optional[User]:
        return db.get(User, user_id)
