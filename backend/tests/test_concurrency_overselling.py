import concurrent.futures
import uuid
from starlette.testclient import TestClient
from backend.app.main import app
from backend.app.database.session import SessionLocal
from backend.app.models.product import Product, ProductVariant
from backend.app.models.seller import SellerProfile


def test_concurrent_checkout_prevents_overselling(db):
    unique_suffix = uuid.uuid4().hex[:8]
    # 1. Setup a product variant with exactly 1 unit available
    seller = db.query(SellerProfile).first()
    test_prod = Product(
        seller_id=seller.id,
        title="Limited Archival Bench",
        slug=f"limited-archival-bench-{unique_suffix}",
        tagline="One of a kind prototype",
        description="Limited collector item.",
        base_price=950.0,
        room_category="living",
        category="chairs",
        collections_json=[],
        dimensions_json={"unit": "in", "width": 48, "depth": 18, "height": 18, "minDoorwayWidth": 24, "weightLbs": 35},
        materials_json={"primaryMaterial": "Solid Teak"},
        badges_json=[],
        is_active=True,
        is_approved=True,
    )
    db.add(test_prod)
    db.flush()

    variant = ProductVariant(
        product_id=test_prod.id,
        sku=f"TEST-BENCH-FINAL-{unique_suffix}",
        color_name="Natural Teak",
        hex_color="#8A5A36",
        fabric_name="Solid Wood",
        price_adjustment=0.0,
        stock_quantity=1, # EXACTLY 1 UNIT
        reserved_quantity=0,
        is_available=True,
    )
    db.add(variant)
    db.commit()
    variant_id = variant.id
    product_id = test_prod.id

    # 2. Simulate 5 concurrent customer checkouts targeting the same final unit
    order_payload = {
        "customerName": "Concurrent Buyer",
        "customerEmail": "concurrent@example.com",
        "items": [
            {
                "productId": product_id,
                "variantId": variant_id,
                "title": "Limited Archival Bench",
                "colorName": "Natural Teak",
                "thumbnail": "https://example.com/bench.jpg",
                "unitPrice": 950.0,
                "quantity": 1,
                "sellerId": seller.id,
            }
        ],
        "subtotal": 950.0,
        "shippingFee": 99.0,
        "taxAmount": 78.38,
        "totalAmount": 1127.38,
        "deliveryTier": "curbside",
        "shippingAddress": {
            "firstName": "Buyer",
            "lastName": "One",
            "email": "concurrent@example.com",
            "phone": "+1 555-999-0000",
            "streetAddress": "100 Market St",
            "city": "San Francisco",
            "stateProvince": "CA",
            "postalCode": "94105",
            "country": "United States",
        },
    }

    results = []

    def attempt_checkout(worker_id):
        # Dedicated client per thread
        with TestClient(app) as client:
            resp = client.post("/api/v1/orders", json=order_payload)
            return resp.status_code

    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
        futures = [executor.submit(attempt_checkout, i) for i in range(5)]
        for f in concurrent.futures.as_completed(futures):
            results.append(f.result())

    # 3. Assertions:
    # Exactly ONE checkout must succeed with 201 Created
    success_count = results.count(201)
    conflict_count = results.count(409)

    assert success_count == 1, f"Expected exactly 1 successful checkout, got {success_count}. Results: {results}"
    assert conflict_count == 4, f"Expected 4 conflicts (HTTP 409), got {conflict_count}. Results: {results}"

    # 4. Verify stock in database is exactly 0 and NEVER negative!
    db_session = SessionLocal()
    refreshed_variant = db_session.get(ProductVariant, variant_id)
    assert refreshed_variant.stock_quantity == 0, f"Stock quantity must be 0, got {refreshed_variant.stock_quantity}"
    db_session.close()
