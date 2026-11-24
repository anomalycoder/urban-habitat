from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import select, desc
from backend.app.models.seller import SellerProfile, SellerVerification, SellerPayout
from backend.app.models.product import Product
from backend.app.models.order import Order, OrderItem
from backend.app.services.product_service import ProductService
from backend.app.services.order_service import OrderService
from backend.app.core.exceptions import EntityNotFoundException


class SellerService:
    @staticmethod
    def _format_seller(seller: SellerProfile, db: Session) -> Dict[str, Any]:
        products_count = db.query(Product).filter(Product.seller_id == seller.id).count()
        payouts = db.scalars(select(SellerPayout).where(SellerPayout.seller_id == seller.id)).all()
        total_revenue = sum(p.gross_amount for p in payouts)

        return {
            "id": seller.id,
            "userId": seller.user_id,
            "businessName": seller.business_name,
            "artisanStory": seller.artisan_story,
            "workshopLocation": seller.workshop_location,
            "establishedYear": seller.established_year,
            "commissionRate": seller.commission_rate,
            "isVerified": seller.is_verified,
            "activeProductsCount": products_count,
            "totalOrdersCount": len(payouts),
            "totalRevenue": total_revenue,
            "averageRating": 4.9,
            "payoutStatus": seller.payout_status,
        }

    @classmethod
    def get_all_sellers(cls, db: Session) -> List[Dict[str, Any]]:
        sellers = db.scalars(select(SellerProfile)).all()
        return [cls._format_seller(s, db) for s in sellers]

    @classmethod
    def get_seller_profile(cls, db: Session, seller_id: str) -> Optional[Dict[str, Any]]:
        seller = db.scalars(
            select(SellerProfile).where(
                (SellerProfile.id == seller_id) | (SellerProfile.user_id == seller_id)
            )
        ).first()
        if not seller:
            return None
        return cls._format_seller(seller, db)

    @classmethod
    def get_seller_products(cls, db: Session, seller_id: str) -> List[Dict[str, Any]]:
        # Match either profile id or user id
        seller = db.scalars(
            select(SellerProfile).where(
                (SellerProfile.id == seller_id) | (SellerProfile.user_id == seller_id)
            )
        ).first()
        target_id = seller.id if seller else seller_id
        products = db.scalars(select(Product).where(Product.seller_id == target_id)).all()
        return [ProductService._format_product(p, seller) for p in products]

    @classmethod
    def get_seller_orders(cls, db: Session, seller_id: str) -> List[Dict[str, Any]]:
        seller = db.scalars(
            select(SellerProfile).where(
                (SellerProfile.id == seller_id) | (SellerProfile.user_id == seller_id)
            )
        ).first()
        target_id = seller.id if seller else seller_id

        # Find all orders containing an item from this seller
        stmt = (
            select(Order)
            .join(OrderItem, OrderItem.order_id == Order.id)
            .where(OrderItem.seller_id == target_id)
            .distinct()
            .order_by(desc(Order.created_at))
        )
        orders = db.scalars(stmt).all()
        return [OrderService._format_order(o) for o in orders]

    @classmethod
    def verify_seller(cls, db: Session, seller_id: str, approve: bool, reason: Optional[str] = None) -> bool:
        seller = db.get(SellerProfile, seller_id)
        if not seller:
            raise EntityNotFoundException("SellerProfile", seller_id)

        seller.is_verified = approve
        seller.payout_status = "active" if approve else "suspended"
        db.commit()
        return True

    @classmethod
    def update_commission_rate(cls, db: Session, seller_id: str, rate: float) -> bool:
        seller = db.get(SellerProfile, seller_id)
        if not seller:
            raise EntityNotFoundException("SellerProfile", seller_id)

        seller.commission_rate = rate
        db.commit()
        return True
