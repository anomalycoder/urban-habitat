from fastapi import APIRouter
from backend.app.api.v1.endpoints import (
    auth,
    products,
    orders,
    sellers,
    admin,
    reviews,
    shipping,
    payments,
    promotions,
    cart,
    wishlist,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(products.router, prefix="/products", tags=["Products & Catalog"])
api_router.include_router(cart.router, prefix="/cart", tags=["Shopping Bag"])
api_router.include_router(wishlist.router, prefix="/wishlist", tags=["Wishlist"])
api_router.include_router(orders.router, prefix="/orders", tags=["Orders & Checkout"])
api_router.include_router(sellers.router, prefix="/sellers", tags=["Sellers & Multi-Vendor"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin Operations"])
api_router.include_router(reviews.router, prefix="/reviews", tags=["Reviews & Ratings"])
api_router.include_router(shipping.router, prefix="/shipping", tags=["Shipping & Freight"])
api_router.include_router(payments.router, prefix="/payments", tags=["Payments"])
api_router.include_router(promotions.router, prefix="/promotions", tags=["Promotions & Coupons"])
