from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from backend.app.core.config import settings
from backend.app.core.exceptions import FurniViewException
from backend.app.middleware.errors import furniview_exception_handler, validation_exception_handler
from backend.app.database.connection import init_db, check_db_connected
from backend.app.api.v1.router import api_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure database schema is present on application startup
    init_db()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="Ultra-premium editorial luxury furniture e-commerce marketplace API.",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
)

# Exception Handlers (RFC 7807)
app.add_exception_handler(FurniViewException, furniview_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)

# CORS Configuration
origins = settings.CORS_ORIGINS if isinstance(settings.CORS_ORIGINS, list) else [str(settings.CORS_ORIGINS)]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include v1 API Router
app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/", tags=["System"])
def root():
    return {
        "brand": "FurniView",
        "aesthetic": "Swiss Typography & Scandinavian Architectural Warmth",
        "status": "online",
        "version": "1.0.0",
        "docs": "/docs",
        "api": settings.API_V1_STR,
    }


@app.get("/health", tags=["System"])
def health_check():
    db_ok = check_db_connected()
    return {
        "status": "healthy" if db_ok else "degraded",
        "database": "connected" if db_ok else "unreachable",
    }
