"""Database seed script for FurniView luxury furniture catalog.
Populates Users, Sellers, Products, Variants, Inventory, Orders, Reviews, and Coupons.
"""
import os
from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import select, delete
from backend.app.core.config import settings
from backend.app.database.session import SessionLocal, engine
from backend.app.database.connection import init_db
from backend.app.core.security import get_password_hash
from backend.app.models.user import User, Address
from backend.app.models.seller import SellerProfile, SellerVerification, SellerPayout
from backend.app.models.product import Category, Collection, Product, ProductVariant
from backend.app.models.order import Order, OrderItem, OrderStatusHistory
from backend.app.models.review import Review
from backend.app.models.promotion import Coupon


def seed_database(force_refresh_products: bool = False):
    init_db()
    db = SessionLocal()

    try:
        # Check if already seeded
        existing_users = db.scalars(select(User)).first()
        if existing_users and not force_refresh_products:
            print("Database already contains data. Checking coupon presence...")
            if db.query(Coupon).count() == 0:
                c1 = Coupon(
                    code="ARCHITECT10",
                    discount_type="percentage",
                    discount_value=10.0,
                    min_spend=1000.0,
                    max_uses=100,
                    used_count=0,
                    valid_from=datetime.now(timezone.utc) - timedelta(days=30),
                    valid_until=datetime.now(timezone.utc) + timedelta(days=365),
                    is_active=True,
                )
                c2 = Coupon(
                    code="EXPIRED20",
                    discount_type="percentage",
                    discount_value=20.0,
                    min_spend=500.0,
                    max_uses=50,
                    used_count=50,
                    valid_from=datetime.now(timezone.utc) - timedelta(days=365),
                    valid_until=datetime.now(timezone.utc) - timedelta(days=30),
                    is_active=True,
                )
                db.add_all([c1, c2])
                db.commit()
            print("Skipping duplicate full seed.")
            return

        print("Seeding FurniView database...")

        # If refreshing products, clean existing products, variants, and reviews
        if force_refresh_products:
            db.query(Review).delete()
            db.query(OrderItem).delete()
            db.query(OrderStatusHistory).delete()
            db.query(Order).delete()
            db.query(ProductVariant).delete()
            db.query(Product).delete()
            db.commit()

        is_dev_or_test = settings.ENVIRONMENT in ("development", "test")
        admin_seed_pw = os.getenv("SEED_ADMIN_PASSWORD") or ("FurniViewAdmin2026!" if is_dev_or_test else None)
        seller_seed_pw = os.getenv("SEED_SELLER_PASSWORD") or ("ArtisanWorkshop2026!" if is_dev_or_test else None)
        customer_seed_pw = os.getenv("SEED_CUSTOMER_PASSWORD") or ("LuxuryClient2026!" if is_dev_or_test else None)
        if not (admin_seed_pw and seller_seed_pw and customer_seed_pw):
            raise RuntimeError("SEED_ADMIN_PASSWORD, SEED_SELLER_PASSWORD, and SEED_CUSTOMER_PASSWORD must be set in production.")

        # 1. SEED USERS (if not present)
        admin_user = db.get(User, "usr-admin-1")
        if not admin_user:
            admin_user = User(
                id="usr-admin-1",
                email="director@furniview.com",
                hashed_password=get_password_hash(admin_seed_pw),
                full_name="Helena Rostova",
                role="admin",
                phone="+1 (212) 555-0199",
                avatar_url="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
                is_active=True,
                is_verified=True,
            )
            seller_user_1 = User(
                id="usr-seller-1",
                email="marcus@nordic-craft.no",
                hashed_password=get_password_hash(seller_seed_pw),
                full_name="Marcus Lindqvist",
                role="seller",
                phone="+47 912 34 567",
                avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
                is_active=True,
                is_verified=True,
            )
            seller_user_2 = User(
                id="usr-seller-2",
                email="kenji@kyoto-woodcraft.jp",
                hashed_password=get_password_hash(seller_seed_pw),
                full_name="Kenji Takahashi",
                role="seller",
                phone="+81 75 123 4567",
                avatar_url="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
                is_active=True,
                is_verified=True,
            )
            seller_user_3 = User(
                id="usr-seller-3",
                email="giovanni@carrara-stone.it",
                hashed_password=get_password_hash(seller_seed_pw),
                full_name="Giovanni Moretti",
                role="seller",
                phone="+39 0584 12345",
                avatar_url="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
                is_active=True,
                is_verified=False,
            )
            customer_user = User(
                id="usr-customer-1",
                email="eleanor.vance@atelier-arch.com",
                hashed_password=get_password_hash(customer_seed_pw),
                full_name="Eleanor Vance",
                role="customer",
                phone="+1 (415) 890-2134",
                avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
                is_active=True,
                is_verified=True,
            )
            db.add_all([admin_user, seller_user_1, seller_user_2, seller_user_3, customer_user])
            db.flush()

            cust_address = Address(
                user_id=customer_user.id,
                first_name="Eleanor",
                last_name="Vance",
                phone="+1 (415) 890-2134",
                street_address="420 Montgomery Street",
                apartment_suite="Penthouse 14B",
                city="San Francisco",
                state_province="CA",
                postal_code="94104",
                country="United States",
                is_default=True,
                has_stairs=False,
                has_freight_elevator=True,
                delivery_notes="Call concierge 30 mins prior to freight elevator booking.",
            )
            db.add(cust_address)

        # 2. SEED SELLERS
        seller_1 = db.get(SellerProfile, "sel-nordic-craft")
        if not seller_1:
            seller_1 = SellerProfile(
                id="sel-nordic-craft",
                user_id="usr-seller-1",
                business_name="Nordic Atelier Oslo",
                slug="nordic-atelier-oslo",
                artisan_story="Specializing in hand-shaped Scandinavian solid timber, sustainable white oak harvesting, and traditional mortise-and-tenon cabinetry.",
                workshop_location="Oslo, Norway",
                established_year=2011,
                commission_rate=0.15,
                is_verified=True,
                payout_status="active",
            )
            seller_2 = SellerProfile(
                id="sel-kyoto-minimal",
                user_id="usr-seller-2",
                business_name="Kyoto Woodcraft Guild",
                slug="kyoto-woodcraft-guild",
                artisan_story="Centuries-old sashimono timber joinery re-imagined for contemporary architectural spaces. Zero metal fasteners, pure harmony of wood and light.",
                workshop_location="Kyoto, Japan",
                established_year=1998,
                commission_rate=0.15,
                is_verified=True,
                payout_status="active",
            )
            seller_3 = SellerProfile(
                id="sel-tuscany-stone",
                user_id="usr-seller-3",
                business_name="Carrara & Terracotta Studio",
                slug="carrara-terracotta-studio",
                artisan_story="Sculptural monolith tables hand-quarried from Italian marble and aged Tuscan terracotta clay, finished with zero-VOC organic wax.",
                workshop_location="Pietrasanta, Italy",
                established_year=2016,
                commission_rate=0.18,
                is_verified=False,
                payout_status="pending_review",
            )
            db.add_all([seller_1, seller_2, seller_3])
            db.flush()

        # 3. SEED ALL 12 LUXURY FURNITURE PRODUCTS
        products_data = [
            {
                "id": "prod-1",
                "seller_id": "sel-nordic-craft",
                "title": "Sora Sculptural Bouclé Sectional",
                "slug": "sora-sculptural-boucle-sectional",
                "tagline": "Fluid kinetic contours wrapped in tactile hand-spun wool bouclé.",
                "description": "Inspired by soft architectural partitions and MOLO's cellular organic forms, the Sora Sectional features curved monolithic seating with high-resiliency duck-down foam layering. Built on kiln-dried European hardwood with reinforced corner blocks.",
                "base_price": 3850.0,
                "original_price": 4200.0,
                "room_category": "living",
                "category": "sofas",
                "collections": ["The Nordic Edit", "Sculptural Lounge"],
                "dimensions": {
                    "unit": "in",
                    "width": 104,
                    "depth": 42,
                    "height": 29,
                    "seatHeight": 17,
                    "seatDepth": 26,
                    "armHeight": 24,
                    "minDoorwayWidth": 34,
                    "weightLbs": 185,
                },
                "materials": {
                    "primaryMaterial": "Kiln-Dried European Birch & Pine",
                    "upholsteryComposition": "65% Merino Wool, 25% Cotton, 10% Linen",
                    "martindaleRubCount": 55000,
                    "woodFinish": "Natural Matte Wax",
                    "joinery": "Double-Dowel & Corner-Blocked",
                    "sustainabilityCert": "FSC-Certified 100%",
                },
                "badges": ["Bestseller", "White-Glove Included", "Ready to Ship"],
                "rating": 4.95,
                "review_count": 38,
                "lead_time_weeks": 2,
                "is_approved": True,
                "variants": [
                    {
                        "id": "var-sora-ivory",
                        "sku": "FV-SRA-IVR-01",
                        "color_name": "Warm Chalk Bouclé",
                        "hex_color": "#F4F0EB",
                        "fabric_name": "Nordic Heavy Bouclé",
                        "price_adjustment": 0.0,
                        "stock_quantity": 12,
                        "images": {
                            "hero": "/product-sofa-1.jpg",
                            "roomContext": "/product-sofa-2.jpg",
                            "textureCloseUp": "/product-sofa-1.jpg",
                            "alternateAngle": "/product-sofa-2.jpg",
                            "dimensionDiagram": "/product-sofa-1.jpg",
                        },
                    },
                    {
                        "id": "var-sora-oat",
                        "sku": "FV-SRA-OAT-02",
                        "color_name": "Muted Oat",
                        "hex_color": "#D7CFC5",
                        "fabric_name": "Belgian Heavy Twill",
                        "price_adjustment": 150.0,
                        "stock_quantity": 8,
                        "images": {
                            "hero": "/product-sofa-2.jpg",
                            "roomContext": "/product-sofa-1.jpg",
                            "textureCloseUp": "/product-sofa-2.jpg",
                            "alternateAngle": "/product-sofa-1.jpg",
                            "dimensionDiagram": "/product-sofa-2.jpg",
                        },
                    },
                ],
            },
            {
                "id": "prod-2",
                "seller_id": "sel-kyoto-minimal",
                "title": "Kyoto Minimalist Solid White Oak Dining Table",
                "slug": "kyoto-minimalist-solid-white-oak-dining-table",
                "tagline": "Traditional Japanese sashimono joinery meets architectural restraint.",
                "description": "Constructed from continuous planks of old-growth Japanese and American White Oak. Hand-planed with Japanese kanna planes for a surface texture that reveals subtle natural grain ripple. Seats 8 to 10 guests.",
                "base_price": 2450.0,
                "original_price": 2700.0,
                "room_category": "dining",
                "category": "tables",
                "collections": ["Kyoto Minimalist", "Solid Timber Heritage"],
                "dimensions": {
                    "unit": "in",
                    "width": 88,
                    "depth": 38,
                    "height": 29.5,
                    "minDoorwayWidth": 30,
                    "weightLbs": 160,
                },
                "materials": {
                    "primaryMaterial": "FSC Solid White Oak",
                    "woodFinish": "Japanese Organic Ceramic Matte Oil",
                    "joinery": "Traditional Mortise & Tenon (Sashimono)",
                    "sustainabilityCert": "FSC 100% Certified",
                },
                "badges": ["Master Artisan Piece", "Ready to Ship"],
                "rating": 5.0,
                "review_count": 24,
                "lead_time_weeks": 1,
                "is_approved": True,
                "variants": [
                    {
                        "id": "var-kyoto-oak-nat",
                        "sku": "FV-KYO-DT-OAK",
                        "color_name": "Bleached White Oak",
                        "hex_color": "#E6D8C3",
                        "fabric_name": "Solid Timber",
                        "price_adjustment": 0.0,
                        "stock_quantity": 6,
                        "images": {
                            "hero": "/product-table-1.jpg",
                            "roomContext": "/product-table-2.jpg",
                            "textureCloseUp": "/product-table-1.jpg",
                            "alternateAngle": "/product-table-2.jpg",
                            "dimensionDiagram": "/product-table-1.jpg",
                        },
                    },
                    {
                        "id": "var-kyoto-oak-smk",
                        "sku": "FV-KYO-DT-SMK",
                        "color_name": "Smoked Dark Oak",
                        "hex_color": "#4A3B32",
                        "fabric_name": "Solid Timber",
                        "price_adjustment": 200.0,
                        "stock_quantity": 3,
                        "images": {
                            "hero": "/product-table-2.jpg",
                            "roomContext": "/product-table-1.jpg",
                            "textureCloseUp": "/product-table-2.jpg",
                            "alternateAngle": "/product-table-1.jpg",
                            "dimensionDiagram": "/product-table-2.jpg",
                        },
                    },
                ],
            },
            {
                "id": "prod-3",
                "seller_id": "sel-nordic-craft",
                "title": "Astral Architectural Lounge Chair",
                "slug": "astral-architectural-lounge-chair",
                "tagline": "Sculptural cantilevers with saddle leather and brushed bronze hardware.",
                "description": "A study in balance and architectural tension. Features an angular steam-bent ash wood chassis holding top-grain vegetable-tanned saddle leather slings.",
                "base_price": 1290.0,
                "original_price": 1450.0,
                "room_category": "living",
                "category": "chairs",
                "collections": ["The Nordic Edit"],
                "dimensions": {
                    "unit": "in",
                    "width": 32,
                    "depth": 34,
                    "height": 31,
                    "seatHeight": 16,
                    "minDoorwayWidth": 28,
                    "weightLbs": 42,
                },
                "materials": {
                    "primaryMaterial": "Solid Smoked Ash",
                    "secondaryMaterial": "Brushed Solid Bronze",
                    "upholsteryComposition": "100% Full-Grain Vegetable-Tanned Italian Leather",
                    "woodFinish": "Hardwax Oil",
                    "joinery": "Blind Mortise & Tenon",
                },
                "badges": ["Quick Ship", "Award Winner", "Bestseller"],
                "rating": 4.85,
                "review_count": 19,
                "lead_time_weeks": 1,
                "is_approved": True,
                "variants": [
                    {
                        "id": "var-astral-cognac",
                        "sku": "FV-AST-CGN",
                        "color_name": "Tuscan Cognac Leather",
                        "hex_color": "#9E5B32",
                        "fabric_name": "Vegetable Leather",
                        "price_adjustment": 0.0,
                        "stock_quantity": 15,
                        "images": {
                            "hero": "/product-chair-1.jpg",
                            "roomContext": "/product-chair-2.jpg",
                            "textureCloseUp": "/product-chair-1.jpg",
                            "alternateAngle": "/product-chair-2.jpg",
                            "dimensionDiagram": "/product-chair-1.jpg",
                        },
                    },
                    {
                        "id": "var-astral-noir",
                        "sku": "FV-AST-NOIR",
                        "color_name": "Noir Ebonized Ash",
                        "hex_color": "#1C1917",
                        "fabric_name": "Aniline Noir Leather",
                        "price_adjustment": 80.0,
                        "stock_quantity": 5,
                        "images": {
                            "hero": "/product-chair-2.jpg",
                            "roomContext": "/product-chair-1.jpg",
                            "textureCloseUp": "/product-chair-2.jpg",
                            "alternateAngle": "/product-chair-1.jpg",
                            "dimensionDiagram": "/product-chair-2.jpg",
                        },
                    },
                ],
            },
            {
                "id": "prod-4",
                "seller_id": "sel-nordic-craft",
                "title": "Soren Low-Profile White Oak Credenza",
                "slug": "soren-low-profile-white-oak-credenza",
                "tagline": "Slatted acoustic tambour doors with precision concealed soft-close runners.",
                "description": "Designed for clean audio equipment integration and editorial object display. Slatted tambour doors glide effortlessly around curved radius corners. Integrated rear cable channels.",
                "base_price": 1850.0,
                "original_price": 2100.0,
                "room_category": "living",
                "category": "storage",
                "collections": ["The Nordic Edit"],
                "dimensions": {
                    "unit": "in",
                    "width": 72,
                    "depth": 20,
                    "height": 24,
                    "minDoorwayWidth": 26,
                    "weightLbs": 135,
                },
                "materials": {
                    "primaryMaterial": "Solid White Oak & Oak Veneer",
                    "secondaryMaterial": "Concealed Soft-Close Blum Hardware",
                    "woodFinish": "Matte Polyurethane Hardwax",
                    "joinery": "Half-Lap Joinery & Flexible Linen Tambour",
                    "sustainabilityCert": "FSC Certified 100%",
                },
                "badges": ["Bestseller", "Ready to Ship"],
                "rating": 4.9,
                "review_count": 14,
                "lead_time_weeks": 1,
                "is_approved": True,
                "variants": [
                    {
                        "id": "var-soren-nat",
                        "sku": "FV-SRN-CRD-OAK",
                        "color_name": "Natural White Oak",
                        "hex_color": "#DFD3C3",
                        "fabric_name": "Timber Slats",
                        "price_adjustment": 0.0,
                        "stock_quantity": 9,
                        "images": {
                            "hero": "/product-credenza-1.jpg",
                            "roomContext": "/product-credenza-2.jpg",
                            "textureCloseUp": "/product-credenza-1.jpg",
                            "alternateAngle": "/product-credenza-2.jpg",
                            "dimensionDiagram": "/product-credenza-1.jpg",
                        },
                    },
                ],
            },
            {
                "id": "prod-5",
                "seller_id": "sel-kyoto-minimal",
                "title": "Komorebi Cloud Platform Bed",
                "slug": "komorebi-cloud-platform-bed",
                "tagline": "Floating low-stance pavilion bed with wrap-around cantilevered ledge.",
                "description": "Embodying Japanese spatial philosophy, the Komorebi platform floats gracefully above your flooring, incorporating nightstand cantilever wings directly into the solid timber base frame. Hand-joined in American black walnut with organic botanical oils.",
                "base_price": 2890.0,
                "original_price": 3200.0,
                "room_category": "bedroom",
                "category": "beds",
                "collections": ["Kyoto Minimalist", "Sanctuary Series"],
                "dimensions": {
                    "unit": "in",
                    "width": 86,
                    "depth": 92,
                    "height": 32,
                    "minDoorwayWidth": 32,
                    "weightLbs": 195,
                },
                "materials": {
                    "primaryMaterial": "Solid Hinoki Cypress & American Walnut",
                    "woodFinish": "Natural Botanical Organic Wax",
                    "joinery": "Traditional Sliding Dovetail (Sashimono)",
                    "sustainabilityCert": "Sustainable Forestry Initiative",
                },
                "badges": ["Artisan Masterwork", "White-Glove Included"],
                "rating": 5.0,
                "review_count": 16,
                "lead_time_weeks": 3,
                "is_approved": True,
                "variants": [
                    {
                        "id": "var-komo-walnut",
                        "sku": "FV-KMB-BED-WLN",
                        "color_name": "American Walnut",
                        "hex_color": "#5C4033",
                        "fabric_name": "Solid Hardwood",
                        "price_adjustment": 0.0,
                        "stock_quantity": 5,
                        "images": {
                            "hero": "/product-bed-1.jpg",
                            "roomContext": "/product-bed-2.jpg",
                            "textureCloseUp": "/product-bed-1.jpg",
                            "alternateAngle": "/product-bed-2.jpg",
                            "dimensionDiagram": "/product-bed-1.jpg",
                        },
                    },
                ],
            },
            {
                "id": "prod-6",
                "seller_id": "sel-kyoto-minimal",
                "title": "Akari Cloud Diffused Floor Lamp",
                "slug": "akari-cloud-diffused-floor-lamp",
                "tagline": "Hand-pressed mulberry washi paper shade over bamboo ribs and blackened iron base.",
                "description": "Casts a warm, atmospheric 2700K ambient glow ideal for dramatic architectural living rooms. Counterweighted with solid white Carrara marble base.",
                "base_price": 680.0,
                "original_price": 750.0,
                "room_category": "living",
                "category": "lighting",
                "collections": ["Kyoto Minimalist", "Sculptural Lighting"],
                "dimensions": {
                    "unit": "in",
                    "width": 24,
                    "depth": 48,
                    "height": 78,
                    "minDoorwayWidth": 24,
                    "weightLbs": 38,
                },
                "materials": {
                    "primaryMaterial": "Solid Brushed Brass & Bamboo",
                    "secondaryMaterial": "Carrara Marble Base & Japanese Mulberry Washi",
                    "sustainabilityCert": "100% Biodegradable Cellulose",
                },
                "badges": ["Quick Ship", "Iconic Lighting"],
                "rating": 4.95,
                "review_count": 27,
                "lead_time_weeks": 1,
                "is_approved": True,
                "variants": [
                    {
                        "id": "var-akari-washi",
                        "sku": "FV-AKR-LMP-WSH",
                        "color_name": "Natural Mulberry Washi",
                        "hex_color": "#F7F6F3",
                        "fabric_name": "Hand-Pressed Paper",
                        "price_adjustment": 0.0,
                        "stock_quantity": 14,
                        "images": {
                            "hero": "/hero-luxury-lounge.jpg",
                            "roomContext": "/hero-winter-sofa.jpg",
                            "textureCloseUp": "/hero-luxury-lounge.jpg",
                            "alternateAngle": "/hero-winter-sofa.jpg",
                            "dimensionDiagram": "/hero-luxury-lounge.jpg",
                        },
                    },
                ],
            },
            {
                "id": "prod-7",
                "seller_id": "sel-tuscany-stone",
                "title": "Aalto Travertine Organic Coffee Table",
                "slug": "aalto-travertine-organic-coffee-table",
                "tagline": "Two-piece interlocking sculptural slabs of unpolished Tuscan Roman travertine.",
                "description": "Honoring raw natural materiality and geological striations. Sealed with matte zero-VOC waterborne repellent while preserving the tactile pitted texture.",
                "base_price": 1450.0,
                "original_price": 1650.0,
                "room_category": "living",
                "category": "tables",
                "collections": ["Monolith Stone", "Stone & Sculptural"],
                "dimensions": {
                    "unit": "in",
                    "width": 54,
                    "depth": 36,
                    "height": 14.5,
                    "minDoorwayWidth": 26,
                    "weightLbs": 140,
                },
                "materials": {
                    "primaryMaterial": "Quarried Italian Roman Travertine",
                    "woodFinish": "Zero-VOC Organic Stone Wax",
                },
                "badges": ["Natural Stone", "Limited Edition"],
                "rating": 4.88,
                "review_count": 11,
                "lead_time_weeks": 2,
                "is_approved": True,
                "variants": [
                    {
                        "id": "var-aalto-trav",
                        "sku": "FV-ALT-CFT-TRV",
                        "color_name": "Roman Beige Travertine",
                        "hex_color": "#D3C5B4",
                        "fabric_name": "Porous Stone Slab",
                        "price_adjustment": 0.0,
                        "stock_quantity": 7,
                        "images": {
                            "hero": "/product-stone-table-1.jpg",
                            "roomContext": "/hero-curated-1.jpg",
                            "textureCloseUp": "/product-stone-table-1.jpg",
                            "alternateAngle": "/hero-curated-1.jpg",
                            "dimensionDiagram": "/product-stone-table-1.jpg",
                        },
                    },
                ],
            },
            {
                "id": "prod-8",
                "seller_id": "sel-nordic-craft",
                "title": "Soller Ceramic & Linen Table Lamp",
                "slug": "soller-ceramic-linen-table-lamp",
                "tagline": "Hand-thrown coarse stoneware base topped with Belgian raw-edge linen drum.",
                "description": "Each ceramic base is individually thrown on a potter's wheel in Oslo, showing unique throwing rings and unglazed iron speckles with an unbleached Belgian linen shade.",
                "base_price": 390.0,
                "original_price": 440.0,
                "room_category": "bedroom",
                "category": "lighting",
                "collections": ["The Nordic Edit", "Sculptural Lighting"],
                "dimensions": {
                    "unit": "in",
                    "width": 14,
                    "depth": 14,
                    "height": 22,
                    "minDoorwayWidth": 16,
                    "weightLbs": 12,
                },
                "materials": {
                    "primaryMaterial": "Wheel-Thrown Norwegian Stoneware",
                    "secondaryMaterial": "100% Unbleached Belgian Linen Shade",
                },
                "badges": ["Quick Ship", "Bestseller"],
                "rating": 5.0,
                "review_count": 18,
                "lead_time_weeks": 1,
                "is_approved": True,
                "variants": [
                    {
                        "id": "var-soller-sand",
                        "sku": "FV-SLL-LMP-SND",
                        "color_name": "Unglazed Sand Stoneware",
                        "hex_color": "#CBBBA0",
                        "fabric_name": "Belgian Linen",
                        "price_adjustment": 0.0,
                        "stock_quantity": 18,
                        "images": {
                            "hero": "/product-lamp-1.jpg",
                            "roomContext": "/product-credenza-1.jpg",
                            "textureCloseUp": "/product-lamp-1.jpg",
                            "alternateAngle": "/product-credenza-1.jpg",
                            "dimensionDiagram": "/product-lamp-1.jpg",
                        },
                    },
                ],
            },
            {
                "id": "prod-9",
                "seller_id": "sel-kyoto-minimal",
                "title": "Kanso Solid Walnut Low Lounge Chair",
                "slug": "kanso-solid-walnut-low-lounge-chair",
                "tagline": "Grounded Japanese proportions celebrating exposed mortise joinery.",
                "description": "Designed for contemplative living and home office reading sanctuaries. Pairs American black walnut hand-rubbed with botanical oils and saddle leather suspension.",
                "base_price": 1650.0,
                "original_price": 1850.0,
                "room_category": "office",
                "category": "chairs",
                "collections": ["Kyoto Minimalist"],
                "dimensions": {
                    "unit": "in",
                    "width": 32,
                    "depth": 35,
                    "height": 28,
                    "seatHeight": 14.5,
                    "seatDepth": 22,
                    "minDoorwayWidth": 29,
                    "weightLbs": 48,
                },
                "materials": {
                    "primaryMaterial": "Solid American Black Walnut",
                    "secondaryMaterial": "Vegetable-Tanned Saddle Leather",
                    "woodFinish": "Organic Walnut Oil & Beeswax",
                    "joinery": "Blind Mortise & Tenon",
                },
                "badges": ["Master Artisan Piece", "Ready to Ship"],
                "rating": 4.95,
                "review_count": 22,
                "lead_time_weeks": 1,
                "is_approved": True,
                "variants": [
                    {
                        "id": "var-kanso-walnut",
                        "sku": "FV-KNS-CHR-WLN",
                        "color_name": "Cognac Leather & Walnut",
                        "hex_color": "#9E5B32",
                        "fabric_name": "Top-Grain Saddle Leather",
                        "price_adjustment": 0.0,
                        "stock_quantity": 6,
                        "images": {
                            "hero": "/product-chair-2.jpg",
                            "roomContext": "/product-chair-1.jpg",
                            "textureCloseUp": "/product-chair-2.jpg",
                            "alternateAngle": "/product-chair-1.jpg",
                            "dimensionDiagram": "/product-chair-2.jpg",
                        },
                    },
                ],
            },
            {
                "id": "prod-10",
                "seller_id": "sel-tuscany-stone",
                "title": "Vessel Terracotta Architectural Urn",
                "slug": "vessel-terracotta-architectural-urn",
                "tagline": "Slow-fired Tuscan porous earthenware for botanical installations.",
                "description": "Wheel-thrown and kiln-fired in Pietrasanta using iron-rich clay. Unpolished exterior celebrates raw mineral color variations ranging from warm peach to deep clay terracotta.",
                "base_price": 340.0,
                "original_price": 390.0,
                "room_category": "outdoor",
                "category": "decor",
                "collections": ["Monolith Stone", "The Tuscan Edit"],
                "dimensions": {
                    "unit": "in",
                    "width": 16,
                    "depth": 16,
                    "height": 24,
                    "minDoorwayWidth": 18,
                    "weightLbs": 28,
                },
                "materials": {
                    "primaryMaterial": "Tuscan Terracotta Clay",
                    "woodFinish": "Raw Porous Mineral Unfinished",
                },
                "badges": ["Artisan Handcrafted", "Natural Clay"],
                "rating": 4.85,
                "review_count": 15,
                "lead_time_weeks": 1,
                "is_approved": True,
                "variants": [
                    {
                        "id": "var-vessel-terra",
                        "sku": "FV-VSL-URN-TER",
                        "color_name": "Warm Tuscan Terracotta",
                        "hex_color": "#B87954",
                        "fabric_name": "Unglazed Earthenware",
                        "price_adjustment": 0.0,
                        "stock_quantity": 11,
                        "images": {
                            "hero": "/hero-curated-3.jpg",
                            "roomContext": "/hero-curated-2.jpg",
                            "textureCloseUp": "/hero-curated-3.jpg",
                            "alternateAngle": "/hero-curated-2.jpg",
                            "dimensionDiagram": "/hero-curated-3.jpg",
                        },
                    },
                ],
            },
            {
                "id": "prod-11",
                "seller_id": "sel-nordic-craft",
                "title": "Freya Minimalist Cane & Linen Bed",
                "slug": "freya-minimalist-cane-linen-bed",
                "tagline": "Hand-woven rattan cane headboard set into solid European ash frame.",
                "description": "Lightness and architectural warmth. Breathable cane weaving softens the bedroom silhouette, supported by a precision European ash platform with integrated slat suspension.",
                "base_price": 2750.0,
                "original_price": 3100.0,
                "room_category": "bedroom",
                "category": "beds",
                "collections": ["The Nordic Edit", "Sanctuary Series"],
                "dimensions": {
                    "unit": "in",
                    "width": 82,
                    "depth": 88,
                    "height": 38,
                    "minDoorwayWidth": 30,
                    "weightLbs": 180,
                },
                "materials": {
                    "primaryMaterial": "Solid European Ash & Natural Cane",
                    "secondaryMaterial": "Brushed Brass Accents",
                    "woodFinish": "Matte Danish Soap Oil",
                    "joinery": "Interlocking Knock-Down Tenons",
                },
                "badges": ["Bestseller", "White-Glove Included"],
                "rating": 4.92,
                "review_count": 29,
                "lead_time_weeks": 2,
                "is_approved": True,
                "variants": [
                    {
                        "id": "var-freya-ash",
                        "sku": "FV-FRY-BED-ASH",
                        "color_name": "Natural Bleached Ash",
                        "hex_color": "#EAE6DE",
                        "fabric_name": "Natural Woven Cane",
                        "price_adjustment": 0.0,
                        "stock_quantity": 4,
                        "images": {
                            "hero": "/hero-cane-bed.jpg",
                            "roomContext": "/product-bed-1.jpg",
                            "textureCloseUp": "/hero-cane-bed.jpg",
                            "alternateAngle": "/product-bed-1.jpg",
                            "dimensionDiagram": "/hero-cane-bed.jpg",
                        },
                    },
                ],
            },
            {
                "id": "prod-12",
                "seller_id": "sel-tuscany-stone",
                "title": "Monolith Honed Travertine Dining Table",
                "slug": "monolith-honed-travertine-dining-table",
                "tagline": "Architectural slab geometry carved from Italian vein-cut travertine.",
                "description": "An unyielding statement of materiality. The Monolith dining table seats 8 to 10 guests over dual fluted cylinder pedestals. Matte honed surface reveals porous geologic cross-sections sealed against wine and oil staining.",
                "base_price": 4200.0,
                "original_price": 4600.0,
                "room_category": "dining",
                "category": "tables",
                "collections": ["Monolith Stone"],
                "dimensions": {
                    "unit": "in",
                    "width": 96,
                    "depth": 42,
                    "height": 30,
                    "minDoorwayWidth": 34,
                    "weightLbs": 340,
                },
                "materials": {
                    "primaryMaterial": "Italian Vein-Cut Roman Travertine",
                    "secondaryMaterial": "Concealed Steel Structural Truss",
                    "woodFinish": "Porous Honed Matte Mineral Sealant",
                    "sustainabilityCert": "Natural Low-Carbon Quarry Certified",
                },
                "badges": ["White-Glove Included", "Limited Edition"],
                "rating": 4.96,
                "review_count": 19,
                "lead_time_weeks": 3,
                "is_approved": True,
                "variants": [
                    {
                        "id": "var-monolith-trav",
                        "sku": "FV-MNL-TBL-TRV",
                        "color_name": "Roman Sand Travertine",
                        "hex_color": "#D8D0C5",
                        "fabric_name": "Natural Stone Slab",
                        "price_adjustment": 0.0,
                        "stock_quantity": 3,
                        "images": {
                            "hero": "/hero-luxury-dining.jpg",
                            "roomContext": "/product-table-1.jpg",
                            "textureCloseUp": "/hero-luxury-dining.jpg",
                            "alternateAngle": "/product-table-1.jpg",
                            "dimensionDiagram": "/hero-luxury-dining.jpg",
                        },
                    },
                ],
            },
            {
                # Pending moderation draft product for admin moderation testing
                "id": "prod-draft-unapproved",
                "seller_id": "sel-tuscany-stone",
                "title": "Pietrasanta Sculptural Plinth (Pending Review)",
                "slug": "pietrasanta-sculptural-plinth-pending",
                "tagline": "Quarried marble column awaiting atelier certification.",
                "description": "Draft product awaiting verification by FurniView curatorial directors.",
                "base_price": 950.0,
                "original_price": 1100.0,
                "room_category": "living",
                "category": "decor",
                "collections": ["Monolith Stone"],
                "dimensions": {"unit": "in", "width": 14, "depth": 14, "height": 36, "weightLbs": 85},
                "materials": {"primaryMaterial": "Carrara Marble"},
                "badges": ["Moderation Queue"],
                "rating": 0.0,
                "review_count": 0,
                "lead_time_weeks": 2,
                "is_approved": False,
                "variants": [
                    {
                        "id": "var-draft-plinth",
                        "sku": "FV-DFT-PLN",
                        "color_name": "Honed Carrara",
                        "hex_color": "#E8E8E8",
                        "fabric_name": "Natural Stone",
                        "price_adjustment": 0.0,
                        "stock_quantity": 2,
                        "images": {
                            "hero": "/hero-curated-1.jpg",
                            "roomContext": "/hero-curated-1.jpg",
                            "textureCloseUp": "/hero-curated-1.jpg",
                            "alternateAngle": "/hero-curated-1.jpg",
                            "dimensionDiagram": "/hero-curated-1.jpg",
                        },
                    }
                ],
            },
        ]

        for p_data in products_data:
            prod = Product(
                id=p_data["id"],
                seller_id=p_data["seller_id"],
                title=p_data["title"],
                slug=p_data["slug"],
                tagline=p_data["tagline"],
                description=p_data["description"],
                base_price=p_data["base_price"],
                original_price=p_data["original_price"],
                room_category=p_data["room_category"],
                category=p_data["category"],
                collections_json=p_data["collections"],
                dimensions_json=p_data["dimensions"],
                materials_json=p_data["materials"],
                badges_json=p_data["badges"],
                rating=p_data["rating"],
                review_count=p_data["review_count"],
                is_customizable=False,
                lead_time_weeks=p_data["lead_time_weeks"],
                requires_freight=p_data["category"] in ("sofas", "tables", "beds", "storage"),
                is_active=True,
                is_approved=p_data["is_approved"],
            )
            db.add(prod)
            db.flush()

            for v_data in p_data["variants"]:
                variant = ProductVariant(
                    id=v_data["id"],
                    product_id=prod.id,
                    sku=v_data["sku"],
                    color_name=v_data["color_name"],
                    hex_color=v_data["hex_color"],
                    fabric_name=v_data["fabric_name"],
                    price_adjustment=v_data["price_adjustment"],
                    stock_quantity=v_data["stock_quantity"],
                    reserved_quantity=0,
                    images_json=v_data["images"],
                    is_available=True,
                )
                db.add(variant)

        # 4. SEED SAMPLE REVIEWS FOR ALL PIECES
        sample_reviews = [
            {
                "product_id": "prod-1",
                "author_name": "Eleanor Vance (Architectural Director)",
                "rating": 5,
                "title": "Exceptional architectural materiality and comfort",
                "content": "We specified the Sora sectional for a Pacific Heights penthouse project. The curvature matches our radius drywall partitions flawlessly. The tactile bouclé feels dense and authentic, not like synthetic polyester imitations.",
                "room_photo_url": "/product-sofa-1.jpg",
                "seller_reply": "Thank you Eleanor. Our Oslo upholstery team meticulously tension-tailors every curve by hand.",
            },
            {
                "product_id": "prod-1",
                "author_name": "Julian K. (Architectural Digest Reviewer)",
                "rating": 5,
                "title": "Fluid kinetic contours that redefine modern living rooms",
                "content": "The curvature anchors the entire open-plan space. Deep seating with high-density down feather layering provides sublime lumbar support.",
                "room_photo_url": "/product-sofa-2.jpg",
                "seller_reply": None,
            },
            {
                "product_id": "prod-2",
                "author_name": "Kenji Takahashi (Kyoto Atelier Critic)",
                "rating": 5,
                "title": "The mortise joinery alone is worth double the price",
                "content": "Zero screws or metal fasteners. You can inspect the hand-chiseled sashimono timber joinery from every vantage. Sturdy, monolithic, and seats eight with architectural ease.",
                "room_photo_url": "/product-table-1.jpg",
                "seller_reply": "Arigato Kenji-san. We honor centuries of Kyoto joinery in every timber plank.",
            },
            {
                "product_id": "prod-3",
                "author_name": "Soren M. (Oslo Villa Owner)",
                "rating": 5,
                "title": "Sublime smoked ash contours and rich saddle leather",
                "content": "The armrests have an organic sculpted curvature that conforms naturally to the forearms. The cognac saddle leather has a gorgeous natural pull-up aroma and soft matte luster.",
                "room_photo_url": "/product-chair-1.jpg",
                "seller_reply": None,
            },
            {
                "product_id": "prod-4",
                "author_name": "Clara Delacroix (Manhattan Loft)",
                "rating": 5,
                "title": "Flawless tambour doors and architectural presence",
                "content": "The white oak grain is continuous across all front panels. The slatted tambour doors glide silently, and the integrated rear acoustic vents keep our audio components cool.",
                "room_photo_url": "/product-credenza-1.jpg",
                "seller_reply": None,
            },
            {
                "product_id": "prod-5",
                "author_name": "Marcus Sterling (San Francisco Residence)",
                "rating": 5,
                "title": "The cantilever nightstands and floating stance transform the bedroom",
                "content": "We were looking for a true Japandi platform bed that felt rooted without being heavy. The Komorebi floats above the flooring effortlessly, and the solid American walnut has exquisite figure and warmth. Zero creaking, completely rigid.",
                "room_photo_url": "/product-bed-1.jpg",
                "seller_reply": "Thank you Marcus. The floating cantilever ledges are tension-locked with internal blind sliding dovetails.",
            },
            {
                "product_id": "prod-5",
                "author_name": "Astrid Lindqvist (Copenhagen Architect)",
                "rating": 5,
                "title": "Masterful timber joinery and serene proportion",
                "content": "Low-profile architectural bliss. The wood finish is silky smooth to the touch, and the proportions give the bedroom an open, meditative air.",
                "room_photo_url": "/product-bed-2.jpg",
                "seller_reply": None,
            },
            {
                "product_id": "prod-6",
                "author_name": "Hannah Berg (Stockholm Penthouse)",
                "rating": 5,
                "title": "The warmth of washi paper brings poetic tranquility",
                "content": "When illuminated at night, the texture of the hand-pressed mulberry fibers casts an intimate, golden glow across the room. The solid marble counterweight base provides rock-solid stability.",
                "room_photo_url": "/hero-luxury-lounge.jpg",
                "seller_reply": None,
            },
            {
                "product_id": "prod-7",
                "author_name": "Matteo Rossi (Milan Design Director)",
                "rating": 5,
                "title": "Sculptural geologic presence that anchors the room",
                "content": "The raw travertine veins and natural cavities are preserved with honesty, yet the sealant repels coffee and wine spills with zero staining. Truly an architectural centerpiece.",
                "room_photo_url": "/product-stone-table-1.jpg",
                "seller_reply": "Grazie Matteo! We hand-select each travertine slab directly from the Pietrasanta quarry.",
            },
            {
                "product_id": "prod-8",
                "author_name": "David Chen (Vancouver Architect)",
                "rating": 5,
                "title": "Tactile stoneware and warm Belgian linen glow",
                "content": "The throwing rings on the ceramic base give it genuine artisan character. It creates a calming, warm ambient light on our bedside table. Perfect proportions.",
                "room_photo_url": "/product-lamp-1.jpg",
                "seller_reply": None,
            },
            {
                "product_id": "prod-9",
                "author_name": "Laurent Mercier (Paris)",
                "rating": 5,
                "title": "Exquisite Japanese craftsmanship and comfort",
                "content": "The exposed joinery details are flawless. Sitting low to the ground fosters a sense of calm and presence. The leather has broken in beautifully.",
                "room_photo_url": "/product-chair-2.jpg",
                "seller_reply": None,
            },
            {
                "product_id": "prod-10",
                "author_name": "Beatrice Fonti (Florence)",
                "rating": 5,
                "title": "Authentic Tuscan clay with raw tactile texture",
                "content": "Placed on our terrace with olive branches. The color shifts subtly as the sun sets, moving from soft ochre to rich terracotta clay.",
                "room_photo_url": "/hero-curated-3.jpg",
                "seller_reply": None,
            },
            {
                "product_id": "prod-11",
                "author_name": "Evelyn Ward (London Residence)",
                "rating": 5,
                "title": "Airy rattan weave and solid ash frame",
                "content": "The cane headboard lets light filter through while remaining very supportive when sitting up to read. The bleached ash timber has a soft Scandinavian luster.",
                "room_photo_url": "/hero-cane-bed.jpg",
                "seller_reply": None,
            },
            {
                "product_id": "prod-12",
                "author_name": "Alexander Vance (Chicago Penthouse)",
                "rating": 5,
                "title": "Incredible weight, permanence, and elegance",
                "content": "The twin fluted pillar bases are structural works of art. White-glove logistics team handled the delivery flawlessly. Comfortably seats our family of ten.",
                "room_photo_url": "/hero-luxury-dining.jpg",
                "seller_reply": None,
            },
        ]

        for r_data in sample_reviews:
            rev = Review(
                product_id=r_data["product_id"],
                user_id="usr-customer-1",
                author_name=r_data["author_name"],
                rating=r_data["rating"],
                title=r_data["title"],
                content=r_data["content"],
                room_photo_url=r_data["room_photo_url"],
                seller_reply=r_data["seller_reply"],
                verified_purchase=True,
                is_approved=True,
            )
            db.add(rev)

        # 5. SEED INITIAL SAMPLE ORDER
        sample_order = Order(
            id="ord-sample-1",
            order_number="FV-2026-89104",
            user_id="usr-customer-1",
            customer_name="Eleanor Vance",
            customer_email="eleanor.vance@atelier-arch.com",
            customer_phone="+1 (415) 890-2134",
            status="freight_dispatched",
            subtotal=3850.0,
            shipping_fee=0.0,
            tax_amount=317.63,
            discount_amount=0.0,
            total_amount=4167.63,
            delivery_tier="white_glove",
            shipping_address_json={
                "firstName": "Eleanor",
                "lastName": "Vance",
                "email": "eleanor.vance@atelier-arch.com",
                "phone": "+1 (415) 890-2134",
                "streetAddress": "420 Montgomery Street",
                "apartmentSuite": "Penthouse 14B",
                "city": "San Francisco",
                "stateProvince": "CA",
                "postalCode": "94104",
                "country": "United States",
                "hasStairs": False,
                "hasFreightElevator": True,
                "deliveryNotes": "Call concierge 30 mins prior to freight elevator booking.",
            },
            tracking_number="FRG-89104-CEVA",
            freight_carrier="CEVA Logistics White-Glove",
            delivery_appointment_window="Thursday, March 5 · 1:00 PM – 4:00 PM PST",
        )
        db.add(sample_order)
        db.flush()

        order_item = OrderItem(
            order_id=sample_order.id,
            product_id="prod-1",
            variant_id="var-sora-ivory",
            seller_id="sel-nordic-craft",
            title="Sora Sculptural Bouclé Sectional",
            color_name="Warm Chalk Bouclé",
            thumbnail_url="/product-sofa-1.jpg",
            unit_price=3850.0,
            quantity=1,
            total_price=3850.0,
        )
        db.add(order_item)

        history_1 = OrderStatusHistory(
            order_id=sample_order.id,
            from_status="pending_payment",
            to_status="paid",
            notes="Payment authorized via Stripe Elements SAQ-A.",
        )
        history_2 = OrderStatusHistory(
            order_id=sample_order.id,
            from_status="paid",
            to_status="freight_dispatched",
            notes="Loaded onto CEVA dedicated climate-controlled freight carrier. BOL #CEVA-89104 issued.",
        )
        db.add_all([history_1, history_2])

        # 6. SEED SAMPLE COUPONS (if not already seeded)
        if db.query(Coupon).count() == 0:
            coupon_active = Coupon(
                code="ARCHITECT10",
                discount_type="percentage",
                discount_value=10.0,
                min_spend=1000.0,
                max_uses=100,
                used_count=0,
                valid_from=datetime.now(timezone.utc) - timedelta(days=30),
                valid_until=datetime.now(timezone.utc) + timedelta(days=365),
                is_active=True,
            )
            coupon_expired = Coupon(
                code="EXPIRED20",
                discount_type="percentage",
                discount_value=20.0,
                min_spend=500.0,
                max_uses=50,
                used_count=50,
                valid_from=datetime.now(timezone.utc) - timedelta(days=365),
                valid_until=datetime.now(timezone.utc) - timedelta(days=30),
                is_active=True,
            )
            db.add_all([coupon_active, coupon_expired])

        db.commit()
        print("Database seeded successfully with 12 luxury furniture pieces and verified reviews!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database(force_refresh_products=True)
