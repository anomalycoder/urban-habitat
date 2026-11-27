from typing import List, Optional, Dict, Any, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import select, or_, and_, desc, asc
from backend.app.models.product import Product, ProductVariant
from backend.app.models.seller import SellerProfile
from backend.app.schemas.product import ProductFiltersSchema, ProductResponse, ProductVariantResponse, ProductCreate
from backend.app.core.exceptions import EntityNotFoundException


class ProductService:
    @staticmethod
    def _format_product(product: Product, seller: Optional[SellerProfile] = None) -> Dict[str, Any]:
        seller_name = seller.business_name if seller else (product.seller.business_name if product.seller else "Artisan Workshop")
        variants = []
        for v in product.variants:
            variants.append({
                "id": v.id,
                "sku": v.sku,
                "colorName": v.color_name,
                "hexColor": v.hex_color,
                "fabricName": v.fabric_name,
                "priceAdjustment": v.price_adjustment,
                "stockQuantity": v.stock_quantity,
                "reservedQuantity": v.reserved_quantity,
                "images": v.images_json or {},
            })

        return {
            "id": product.id,
            "sellerId": product.seller_id,
            "sellerName": seller_name,
            "sellerRating": 4.9,
            "title": product.title,
            "slug": product.slug,
            "tagline": product.tagline,
            "description": product.description,
            "basePrice": product.base_price,
            "originalPrice": product.original_price,
            "roomCategory": product.room_category,
            "category": product.category,
            "collections": product.collections_json or [],
            "dimensions": product.dimensions_json or {},
            "materials": product.materials_json or {},
            "variants": variants,
            "badges": product.badges_json or [],
            "rating": product.rating,
            "reviewCount": product.review_count,
            "isCustomizable": product.is_customizable,
            "leadTimeWeeks": product.lead_time_weeks,
            "requiresFreight": product.requires_freight,
            "isActive": product.is_active,
            "isApproved": product.is_approved,
            "createdAt": product.created_at.isoformat() if hasattr(product.created_at, "isoformat") else str(product.created_at),
        }

    @classmethod
    def get_products(
        cls, db: Session, filters: ProductFiltersSchema, include_unapproved: bool = False
    ) -> Tuple[List[Dict[str, Any]], int]:
        stmt = select(Product)
        if not include_unapproved:
            stmt = stmt.where(Product.is_active == True, Product.is_approved == True)

        if filters.roomCategory and filters.roomCategory != "all":
            stmt = stmt.where(Product.room_category == filters.roomCategory)

        if filters.category and filters.category != "all":
            stmt = stmt.where(Product.category == filters.category)

        if filters.minPrice is not None:
            stmt = stmt.where(Product.base_price >= filters.minPrice)

        if filters.maxPrice is not None:
            stmt = stmt.where(Product.base_price <= filters.maxPrice)

        if filters.readyToShipOnly:
            stmt = stmt.where(Product.lead_time_weeks <= 1)

        # Sorting
        if filters.sortBy == "price-asc":
            stmt = stmt.order_by(asc(Product.base_price))
        elif filters.sortBy == "price-desc":
            stmt = stmt.order_by(desc(Product.base_price))
        elif filters.sortBy == "rating":
            stmt = stmt.order_by(desc(Product.rating))
        elif filters.sortBy == "newest":
            stmt = stmt.order_by(desc(Product.created_at))
        else:
            stmt = stmt.order_by(asc(Product.id))

        products = list(db.scalars(stmt).all())

        # In-memory post-filters for JSON fields and multi-keyword search
        if filters.searchQuery:
            raw_query = filters.searchQuery.strip().lower()
            keywords = [k for k in raw_query.split() if k]

            def product_matches_query(p: Product) -> bool:
                materials_vals = " ".join(str(v) for v in (p.materials_json or {}).values())
                collections_vals = " ".join(p.collections_json or [])
                badges_vals = " ".join(p.badges_json or [])
                variants_vals = " ".join(
                    f"{v.color_name} {v.fabric_name} {v.sku}" for v in p.variants
                )
                seller_val = p.seller.business_name if p.seller else ""

                searchable_text = (
                    f"{p.title} {p.tagline or ''} {p.description or ''} "
                    f"{p.category} {p.room_category} {collections_vals} {badges_vals} "
                    f"{materials_vals} {variants_vals} {seller_val}"
                ).lower()

                return all(kw in searchable_text for kw in keywords)

            products = [p for p in products if product_matches_query(p)]

        if filters.collection and filters.collection != "all":
            products = [p for p in products if filters.collection in (p.collections_json or [])]

        if filters.inStockOnly:
            products = [
                p for p in products
                if any((v.stock_quantity - v.reserved_quantity) > 0 for v in p.variants)
            ]

        total = len(products)
        start = (filters.page - 1) * filters.limit
        end = start + filters.limit
        paginated = products[start:end]

        return [cls._format_product(p) for p in paginated], total

    @classmethod
    def get_by_slug(cls, db: Session, slug: str) -> Optional[Dict[str, Any]]:
        product = db.scalars(select(Product).where(Product.slug == slug)).first()
        if not product:
            return None
        return cls._format_product(product)

    @classmethod
    def get_by_id(cls, db: Session, product_id: str) -> Optional[Dict[str, Any]]:
        product = db.get(Product, product_id)
        if not product:
            return None
        return cls._format_product(product)

    @classmethod
    def get_related(cls, db: Session, product_id: str, limit: int = 4) -> List[Dict[str, Any]]:
        target = db.get(Product, product_id)
        if not target:
            products = db.scalars(select(Product).where(Product.is_approved == True).limit(limit)).all()
            return [cls._format_product(p) for p in products]

        stmt = select(Product).where(
            Product.id != product_id,
            Product.room_category == target.room_category,
            Product.is_approved == True,
        ).limit(limit)
        related = db.scalars(stmt).all()
        return [cls._format_product(p) for p in related]

    @classmethod
    def update_inventory(cls, db: Session, product_id: str, variant_id: str, new_stock: int) -> bool:
        variant = db.scalars(
            select(ProductVariant).where(
                ProductVariant.id == variant_id,
                ProductVariant.product_id == product_id,
            )
        ).first()
        if not variant:
            raise EntityNotFoundException("ProductVariant", variant_id)
        variant.stock_quantity = new_stock
        db.commit()
        return True

    @classmethod
    def create_product(cls, db: Session, seller_id: str, product_in: ProductCreate) -> Dict[str, Any]:
        slug = product_in.title.lower().replace(" ", "-").replace("'", "").replace("&", "and")
        existing_slug = db.scalars(select(Product).where(Product.slug == slug)).first()
        if existing_slug:
            slug = f"{slug}-{int(db.query(Product).count()) + 1}"

        product = Product(
            seller_id=seller_id,
            title=product_in.title,
            slug=slug,
            tagline=product_in.tagline,
            description=product_in.description,
            base_price=product_in.basePrice,
            original_price=product_in.originalPrice,
            room_category=product_in.roomCategory,
            category=product_in.category,
            collections_json=product_in.collections,
            dimensions_json=product_in.dimensions.model_dump(),
            materials_json=product_in.materials.model_dump(),
            badges_json=product_in.badges,
            rating=5.0,
            review_count=0,
            is_customizable=product_in.isCustomizable,
            lead_time_weeks=product_in.leadTimeWeeks,
            requires_freight=product_in.requiresFreight,
            is_active=True,
            is_approved=False, # Curation review required
        )
        db.add(product)
        db.flush()

        for v_in in product_in.variants:
            variant = ProductVariant(
                product_id=product.id,
                sku=v_in.sku,
                color_name=v_in.colorName,
                hex_color=v_in.hexColor,
                fabric_name=v_in.fabricName,
                price_adjustment=v_in.priceAdjustment,
                stock_quantity=v_in.stockQuantity,
                reserved_quantity=0,
                images_json=v_in.images,
                is_available=True,
            )
            db.add(variant)

        db.commit()
        db.refresh(product)
        return cls._format_product(product)
