"""Database seed script for FurniView luxury furniture catalog.
Populates Users, Sellers, Products, Variants, Inventory, Orders, and Reviews.
"""
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from sqlalchemy import select
from backend.app.database.session import SessionLocal, engine
from backend.app.database.connection import init_db
from backend.app.core.security import get_password_hash
from backend.app.models.user import User, Address
from backend.app.models.seller import SellerProfile, SellerVerification, SellerPayout
from backend.app.models.product import Category, Collection, Product, ProductVariant
from backend.app.models.order import Order, OrderItem, OrderStatusHistory
from backend.app.models.review import Review
from backend.app.models.promotion import Coupon


def seed_database():
    init_db()
    db = SessionLocal()

    try:
        # Check if already seeded
        existing_users = db.scalars(select(User)).first()
        if existing_users:
            if db.query(Coupon).count() == 0:
                from datetime import timedelta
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
                print("Coupons seeded successfully.")
            print("Database already contains data. Skipping duplicate seed.")
            return

        print("Seeding FurniView database...")

        # 1. SEED USERS
        admin_user = User(
            id="usr-admin-1",
            email="director@furniview.com",
            hashed_password=get_password_hash("FurniViewAdmin2026!"),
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
            hashed_password=get_password_hash("ArtisanWorkshop2026!"),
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
            hashed_password=get_password_hash("ArtisanWorkshop2026!"),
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
            hashed_password=get_password_hash("ArtisanWorkshop2026!"),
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
            hashed_password=get_password_hash("LuxuryClient2026!"),
            full_name="Eleanor Vance",
            role="customer",
            phone="+1 (415) 890-2134",
            avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
            is_active=True,
            is_verified=True,
        )

        db.add_all([admin_user, seller_user_1, seller_user_2, seller_user_3, customer_user])
        db.flush()

        # Customer Address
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
        seller_1 = SellerProfile(
            id="sel-nordic-craft",
            user_id=seller_user_1.id,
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
            user_id=seller_user_2.id,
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
            user_id=seller_user_3.id,
            business_name="Carrara & Terracotta Studio",
            slug="carrara-terracotta-studio",
            artisan_story="Sculptural monolith tables hand-quarried from Italian marble and aged Tuscan terracotta clay, finished with zero-VOC organic wax.",
            workshop_location="Pietrasanta, Italy",
            established_year=2016,
            commission_rate=0.18,
            is_verified=False, # In moderation queue
            payout_status="pending_review",
        )
        db.add_all([seller_1, seller_2, seller_3])
        db.flush()

        # 3. SEED PRODUCTS
        products_data = [
            {
                "id": "prod-1",
                "seller_id": seller_1.id,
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
                "badges": ["Bestseller", "White-Glove Included", "Handcrafted in Oslo"],
                "rating": 4.9,
                "review_count": 38,
                "lead_time_weeks": 3,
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
                            "hero": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85",
                            "roomContext": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=85",
                            "textureCloseUp": "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85",
                            "alternateAngle": "https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=1200&q=85",
                            "dimensionDiagram": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
                        },
                    },
                    {
                        "id": "var-sora-oat",
                        "sku": "FV-SRA-OAT-02",
                        "color_name": "Muted Oat",
                        "hex_color": "#D7CFC5",
                        "fabric_name": "Belgian Heavy Twill",
                        "price_adjustment": 200.0,
                        "stock_quantity": 8,
                        "images": {
                            "hero": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=85",
                            "roomContext": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85",
                            "textureCloseUp": "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85",
                            "alternateAngle": "https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=1200&q=85",
                            "dimensionDiagram": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
                        },
                    },
                ],
            },
            {
                "id": "prod-2",
                "seller_id": seller_2.id,
                "title": "Kyoto Minimalist Solid White Oak Dining Table",
                "slug": "kyoto-minimalist-solid-white-oak-dining-table",
                "tagline": "Traditional Japanese sashimono joinery meets architectural restraint.",
                "description": "Constructed from continuous planks of old-growth Japanese and American White Oak. Hand-planed with Japanese kanna planes for a surface texture that reveals subtle natural grain ripple. Seats 8 to 10 guests.",
                "base_price": 2450.0,
                "original_price": 2700.0,
                "room_category": "dining",
                "category": "tables",
                "collections": ["The Kyoto Edit", "Solid Timber Heritage"],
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
                            "hero": "https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=1200&q=85",
                            "roomContext": "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1200&q=85",
                            "textureCloseUp": "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=85",
                            "alternateAngle": "https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=1200&q=85",
                            "dimensionDiagram": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
                        },
                    },
                ],
            },
            {
                "id": "prod-3",
                "seller_id": seller_1.id,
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
                },
                "badges": ["Quick Ship", "Award Winner"],
                "rating": 4.8,
                "review_count": 19,
                "lead_time_weeks": 1,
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
                            "hero": "https://images.unsplash.com/photo-1580481077190-73614591e80d?auto=format&fit=crop&w=1200&q=85",
                            "roomContext": "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=1200&q=85",
                            "textureCloseUp": "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85",
                            "alternateAngle": "https://images.unsplash.com/photo-1580481077190-73614591e80d?auto=format&fit=crop&w=1200&q=85",
                            "dimensionDiagram": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
                        },
                    },
                ],
            },
            {
                "id": "prod-4",
                "seller_id": seller_1.id,
                "title": "Soren Low-Profile White Oak Credenza",
                "slug": "soren-low-profile-white-oak-credenza",
                "tagline": "Slatted acoustic tambour doors with precision concealed soft-close runners.",
                "description": "Designed for clean audio equipment integration and editorial object display. Slatted tambour doors glide effortlessly around curved radius corners.",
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
                },
                "badges": ["Bestseller"],
                "rating": 4.9,
                "review_count": 14,
                "lead_time_weeks": 2,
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
                            "hero": "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=85",
                            "roomContext": "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1200&q=85",
                            "textureCloseUp": "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=85",
                            "alternateAngle": "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=85",
                            "dimensionDiagram": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
                        },
                    },
                ],
            },
            {
                "id": "prod-5",
                "seller_id": seller_2.id,
                "title": "Komorebi Cloud Platform Bed",
                "slug": "komorebi-cloud-platform-bed",
                "tagline": "Floating low-stance pavilion bed with wrap-around cantilevered ledge.",
                "description": "Embodying Japanese spatial philosophy, the Komorebi platform floats gracefully above your flooring, incorporating nightstand cantilever wings directly into the solid timber base frame.",
                "base_price": 2890.0,
                "original_price": 3200.0,
                "room_category": "bedroom",
                "category": "beds",
                "collections": ["The Kyoto Edit"],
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
                    "woodFinish": "Natural Botanical Wax",
                    "joinery": "Traditional Sliding Dovetail",
                },
                "badges": ["Artisan Masterwork"],
                "rating": 5.0,
                "review_count": 16,
                "lead_time_weeks": 4,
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
                            "hero": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85",
                            "roomContext": "https://images.unsplash.com/photo-1540518614846-7ede433c4550?auto=format&fit=crop&w=1200&q=85",
                            "textureCloseUp": "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=85",
                            "alternateAngle": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85",
                            "dimensionDiagram": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
                        },
                    },
                ],
            },
            {
                "id": "prod-6",
                "seller_id": seller_1.id,
                "title": "Akari Pleated Brass Arc Floor Lamp",
                "slug": "akari-pleated-brass-arc-floor-lamp",
                "tagline": "Hand-folded Japanese washi paper shade over a hand-brushed solid brass bow.",
                "description": "Casts a warm, atmospheric glow ideal for dramatic living room reading corners. Counterweighted with solid white Carrara marble base.",
                "base_price": 680.0,
                "original_price": 750.0,
                "room_category": "lighting",
                "category": "lighting",
                "collections": ["Sculptural Lighting"],
                "dimensions": {
                    "unit": "in",
                    "width": 24,
                    "depth": 48,
                    "height": 78,
                    "minDoorwayWidth": 24,
                    "weightLbs": 38,
                },
                "materials": {
                    "primaryMaterial": "Solid Brushed Brass",
                    "secondaryMaterial": "Carrara Marble Base & Japanese Mulberry Washi",
                },
                "badges": ["Quick Ship"],
                "rating": 4.9,
                "review_count": 27,
                "lead_time_weeks": 1,
                "variants": [
                    {
                        "id": "var-akari-brass",
                        "sku": "FV-AKR-LMP-BRS",
                        "color_name": "Antiqued Brass",
                        "hex_color": "#C5A059",
                        "fabric_name": "Mulberry Washi Paper",
                        "price_adjustment": 0.0,
                        "stock_quantity": 22,
                        "images": {
                            "hero": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=85",
                            "roomContext": "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=85",
                            "textureCloseUp": "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85",
                            "alternateAngle": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=85",
                            "dimensionDiagram": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
                        },
                    },
                ],
            },
            {
                "id": "prod-7",
                "seller_id": seller_3.id,
                "title": "Aalto Travertine Organic Coffee Table",
                "slug": "aalto-travertine-organic-coffee-table",
                "tagline": "Two-piece interlocking sculptural slabs of unpolished Tuscan Roman travertine.",
                "description": "Honoring raw natural materiality and geological striations. Sealed with matte zero-VOC waterborne repellent while preserving the tactile pitted texture.",
                "base_price": 1450.0,
                "original_price": 1650.0,
                "room_category": "living",
                "category": "tables",
                "collections": ["Stone & Sculptural"],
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
                "rating": 4.8,
                "review_count": 11,
                "lead_time_weeks": 2,
                "variants": [
                    {
                        "id": "var-aalto-trav",
                        "sku": "FV-ALT-CFT-TRV",
                        "color_name": "Roman Beige Travertine",
                        "hex_color": "#D3C5B4",
                        "fabric_name": "Porous Travertine",
                        "price_adjustment": 0.0,
                        "stock_quantity": 7,
                        "images": {
                            "hero": "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85",
                            "roomContext": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=85",
                            "textureCloseUp": "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=85",
                            "alternateAngle": "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85",
                            "dimensionDiagram": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
                        },
                    },
                ],
            },
            {
                "id": "prod-8",
                "seller_id": seller_1.id,
                "title": "Soller Ceramic & Linen Table Lamp",
                "slug": "soller-ceramic-linen-table-lamp",
                "tagline": "Hand-thrown coarse stoneware base topped with Belgian raw-edge linen drum.",
                "description": "Each ceramic base is individually thrown on a potter's wheel in Oslo, showing unique throwing rings and unglazed iron speckles.",
                "base_price": 390.0,
                "original_price": 440.0,
                "room_category": "lighting",
                "category": "lighting",
                "collections": ["The Nordic Edit"],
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
                "badges": ["Quick Ship"],
                "rating": 5.0,
                "review_count": 8,
                "lead_time_weeks": 1,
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
                            "hero": "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=85",
                            "roomContext": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=85",
                            "textureCloseUp": "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85",
                            "alternateAngle": "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=85",
                            "dimensionDiagram": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
                        },
                    },
                ],
            },
        ]

        for p_data in products_data:
            # prod-7 is from unverified seller 3, so keep is_approved = False for moderation queue testing!
            is_approved = p_data["id"] != "prod-7"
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
                requires_freight=True,
                is_active=True,
                is_approved=is_approved,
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

        # 4. SEED SAMPLE REVIEWS
        review_1 = Review(
            product_id="prod-1",
            user_id=customer_user.id,
            author_name="Eleanor Vance (Architectural Director)",
            rating=5,
            title="Exceptional architectural materiality and comfort",
            content="We specified the Sora sectional for a Pacific Heights penthouse project. The curvature matches our radius drywall partitions flawlessly. The tactile bouclé feels dense and authentic, not like synthetic polyester imitations.",
            room_photo_url="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=80",
            seller_reply="Thank you Eleanor. Our Oslo upholstery team meticulously tension-tailors every curve by hand.",
            verified_purchase=True,
            is_approved=True,
        )
        review_2 = Review(
            product_id="prod-2",
            user_id=customer_user.id,
            author_name="Julian Sterling",
            rating=5,
            title="The timber joinery is museum quality",
            content="Zero wobble, pure continuous white oak grain. The finish smells faintly of natural beeswax. Worth every dollar of the investment.",
            room_photo_url="https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=600&q=80",
            verified_purchase=True,
            is_approved=True,
        )
        db.add_all([review_1, review_2])

        # 5. SEED INITIAL SAMPLE ORDER
        sample_order = Order(
            id="ord-sample-1",
            order_number="FV-2026-89104",
            user_id=customer_user.id,
            customer_name="Eleanor Vance",
            customer_email="eleanor.vance@atelier-arch.com",
            customer_phone="+1 (415) 890-2134",
            status="freight_dispatched",
            subtotal=3850.0,
            shipping_fee=0.0, # Free over $3500 threshold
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
            freight_carrier="CEVA Logistics White-Glove White Glove",
            delivery_appointment_window="Thursday, March 5 · 1:00 PM – 4:00 PM PST",
        )
        db.add(sample_order)
        db.flush()

        order_item = OrderItem(
            order_id=sample_order.id,
            product_id="prod-1",
            variant_id="var-sora-ivory",
            seller_id=seller_1.id,
            title="Sora Sculptural Bouclé Sectional",
            color_name="Warm Chalk Bouclé",
            thumbnail_url="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80",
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

        # 6. SEED SAMPLE COUPONS
        from datetime import timedelta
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
        print("Database seeded successfully with luxury furniture catalog!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
