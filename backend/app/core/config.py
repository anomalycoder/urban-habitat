import json
from typing import List, Union
from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "FurniView E-Commerce API"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    API_V1_STR: str = "/api/v1"

    # Security
    SECRET_KEY: str = "furniview-editorial-luxury-jwt-secret-key-production-replace-32chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Database
    DATABASE_URL: str = "sqlite:///./furniview.db"

    # CORS
    CORS_ORIGINS: Union[List[str], str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://localhost:8000",
    ]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str):
            if v.startswith("[") and v.endswith("]"):
                try:
                    return json.loads(v)
                except Exception:
                    pass
            return [i.strip() for i in v.split(",") if i.strip()]
        elif isinstance(v, list):
            return v
        return []

    # E-Commerce Domain Defaults
    DEFAULT_COMMISSION_RATE: float = 0.15
    INVENTORY_RESERVATION_EXPIRY_MINUTES: int = 15
    CURBSIDE_FREIGHT_FEE: float = 99.00
    ROOM_OF_CHOICE_FREIGHT_FEE: float = 179.00
    WHITE_GLOVE_FREIGHT_FEE: float = 249.00

    # Stripe
    STRIPE_SECRET_KEY: str = "sk_test_furniview_development_placeholder"
    STRIPE_WEBHOOK_SECRET: str = "whsec_furniview_webhook_placeholder"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="allow",
    )

    def validate_production_security(self) -> None:
        if self.ENVIRONMENT.lower() == "production":
            if self.SECRET_KEY == "furniview-editorial-luxury-jwt-secret-key-production-replace-32chars":
                raise RuntimeError("Production SECRET_KEY must be overridden via environment variable.")
            if self.DEBUG:
                raise RuntimeError("DEBUG must be False in production.")
            if self.STRIPE_SECRET_KEY.startswith("sk_test_furniview_"):
                raise RuntimeError("Production STRIPE_SECRET_KEY must be configured.")


settings = Settings()
