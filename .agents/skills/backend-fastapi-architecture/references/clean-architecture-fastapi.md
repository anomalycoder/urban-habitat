# Clean Architecture & FastAPI Layering Guide

## 1. Request Flow
```
Client Request -> FastAPI Route Endpoint -> Dependency Injection (Auth, DB)
                       |
               Domain Service Layer (e.g. OrderService.checkout)
                       |
               Data Access (SQLAlchemy AsyncSession) -> PostgreSQL
                       |
           Return Pydantic Response Schema (Serialization)
```

## 2. Pydantic Settings Configuration (`app/core/config.py`)
```python
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import PostgresDsn, computed_field
from typing import List

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_ignore_empty=True, extra="ignore")

    PROJECT_NAME: str = "FurniView API"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30

    POSTGRES_SERVER: str
    POSTGRES_PORT: int = 5432
    POSTGRES_USER: str
    POSTGRES_PASSWORD: str
    POSTGRES_DB: str

    @computed_field
    @property
    def SQLALCHEMY_DATABASE_URI(self) -> str:
        return f"postgresql+asyncpg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    REDIS_URL: str = "redis://localhost:6379/0"
    STRIPE_SECRET_KEY: str
    STRIPE_WEBHOOK_SECRET: str
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "https://furniview.com"]

settings = Settings()
```

## 3. RFC 7807 Problem Details Error Handling
```python
from fastapi import Request, status
from fastapi.responses import JSONResponse

class AppException(Exception):
    def __init__(self, title: str, detail: str, status_code: int = 400, type_url: str = "about:blank"):
        self.title = title
        self.detail = detail
        self.status_code = status_code
        self.type_url = type_url

async def app_exception_handler(request: Request, exc: AppException):
    return JSONResponse(
        status_code=exc.status_code,
        media_type="application/problem+json",
        content={
            "type": exc.type_url,
            "title": exc.title,
            "status": exc.status_code,
            "detail": exc.detail,
            "instance": str(request.url),
        },
    )
```
