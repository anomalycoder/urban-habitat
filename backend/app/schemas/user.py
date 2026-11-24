from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field


class AddressBase(BaseModel):
    first_name: str
    last_name: str
    phone: str
    street_address: str
    apartment_suite: Optional[str] = None
    city: str
    state_province: str
    postal_code: str
    country: str = "United States"
    is_default: bool = False
    has_stairs: bool = False
    has_freight_elevator: bool = False
    delivery_notes: Optional[str] = None


class AddressCreate(AddressBase):
    pass


class AddressResponse(AddressBase):
    id: str
    user_id: str
    created_at: datetime
    model_config = {"from_attributes": True}


class UserBase(BaseModel):
    email: str
    full_name: str
    phone: Optional[str] = None
    avatar_url: Optional[str] = None


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)
    role: str = "customer" # customer, seller, admin


class UserLogin(BaseModel):
    email: str
    password: str


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None


class UserResponse(UserBase):
    id: str
    role: str
    is_active: bool
    is_verified: bool
    seller_id: Optional[str] = None
    created_at: datetime
    addresses: List[AddressResponse] = []
    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
