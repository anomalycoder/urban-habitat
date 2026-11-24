from enum import Enum


class Role(str, Enum):
    CUSTOMER = "customer"
    SELLER = "seller"
    ADMIN = "admin"
    SUPERADMIN = "superadmin"


class Permissions:
    # Customer
    VIEW_CATALOG = "view_catalog"
    MANAGE_OWN_CART = "manage_own_cart"
    PLACE_ORDER = "place_order"
    WRITE_REVIEW = "write_review"

    # Seller
    MANAGE_SELLER_PRODUCTS = "manage_seller_products"
    UPDATE_INVENTORY = "update_inventory"
    VIEW_SELLER_ORDERS = "view_seller_orders"
    REQUEST_PAYOUT = "request_payout"

    # Admin
    VERIFY_SELLER = "verify_seller"
    APPROVE_PRODUCT = "approve_product"
    MANAGE_COMMISSIONS = "manage_commissions"
    VIEW_ALL_ORDERS = "view_all_orders"
    MANAGE_PLATFORM = "manage_platform"


ROLE_PERMISSIONS = {
    Role.CUSTOMER: [
        Permissions.VIEW_CATALOG,
        Permissions.MANAGE_OWN_CART,
        Permissions.PLACE_ORDER,
        Permissions.WRITE_REVIEW,
    ],
    Role.SELLER: [
        Permissions.VIEW_CATALOG,
        Permissions.MANAGE_SELLER_PRODUCTS,
        Permissions.UPDATE_INVENTORY,
        Permissions.VIEW_SELLER_ORDERS,
        Permissions.REQUEST_PAYOUT,
    ],
    Role.ADMIN: [
        Permissions.VIEW_CATALOG,
        Permissions.MANAGE_SELLER_PRODUCTS,
        Permissions.UPDATE_INVENTORY,
        Permissions.VIEW_SELLER_ORDERS,
        Permissions.REQUEST_PAYOUT,
        Permissions.VERIFY_SELLER,
        Permissions.APPROVE_PRODUCT,
        Permissions.MANAGE_COMMISSIONS,
        Permissions.VIEW_ALL_ORDERS,
        Permissions.MANAGE_PLATFORM,
    ],
}
