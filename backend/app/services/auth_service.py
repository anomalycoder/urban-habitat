from typing import Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import select
from backend.app.models.user import User
from backend.app.models.seller import SellerProfile
from backend.app.schemas.user import UserCreate, UserResponse
from backend.app.core.security import get_password_hash, verify_password, create_access_token, create_refresh_token
from backend.app.core.exceptions import AuthenticationFailedException, ConflictException


class AuthService:
    @staticmethod
    def register(db: Session, user_in: UserCreate) -> Tuple[User, str, str]:
        existing = db.scalars(select(User).where(User.email == user_in.email)).first()
        if existing:
            raise ConflictException(f"User with email '{user_in.email}' already exists.")

        hashed_pw = get_password_hash(user_in.password)
        user = User(
            email=user_in.email,
            hashed_password=hashed_pw,
            full_name=user_in.full_name,
            role=user_in.role,
            phone=user_in.phone,
            avatar_url=user_in.avatar_url,
            is_active=True,
            is_verified=False,
        )
        db.add(user)
        db.flush()

        # If registering as a seller, auto-create a pending SellerProfile
        if user_in.role == "seller":
            slug = user_in.full_name.lower().replace(" ", "-") + f"-{user.id[:6]}"
            seller = SellerProfile(
                user_id=user.id,
                business_name=f"{user_in.full_name}'s Workshop",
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
        user = db.scalars(select(User).where(User.email == email)).first()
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
