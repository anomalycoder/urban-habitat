from typing import Any, Optional
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.api.deps import get_db
from backend.app.schemas.product import ProductFiltersSchema, ProductListResponse, ProductResponse
from backend.app.services.product_service import ProductService

router = APIRouter()


@router.get("")
def list_products(
    searchQuery: Optional[str] = Query(None),
    roomCategory: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    collection: Optional[str] = Query(None),
    minPrice: Optional[float] = Query(None),
    maxPrice: Optional[float] = Query(None),
    inStockOnly: Optional[bool] = Query(False),
    readyToShipOnly: Optional[bool] = Query(False),
    sortBy: Optional[str] = Query("featured"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
) -> Any:
    filters = ProductFiltersSchema(
        searchQuery=searchQuery,
        roomCategory=roomCategory,
        category=category,
        collection=collection,
        minPrice=minPrice,
        maxPrice=maxPrice,
        inStockOnly=inStockOnly,
        readyToShipOnly=readyToShipOnly,
        sortBy=sortBy,
        page=page,
        limit=limit,
    )
    items, total = ProductService.get_products(db, filters)
    total_pages = max(1, (total + limit - 1) // limit)
    return {
        "items": items,
        "total": total,
        "page": page,
        "totalPages": total_pages,
    }


@router.get("/slug/{slug}")
def get_product_by_slug(slug: str, db: Session = Depends(get_db)) -> Any:
    product = ProductService.get_by_slug(db, slug)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with slug '{slug}' not found",
        )
    return product


@router.get("/{product_id}")
def get_product_by_id(product_id: str, db: Session = Depends(get_db)) -> Any:
    product = ProductService.get_by_id(db, product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with id '{product_id}' not found",
        )
    return product


@router.get("/{product_id}/related")
def get_related_products(
    product_id: str,
    limit: int = Query(4, ge=1, le=12),
    db: Session = Depends(get_db),
) -> Any:
    return ProductService.get_related(db, product_id, limit)
