def test_create_order_success(client):
    order_payload = {
        "customerId": "usr-customer-1",
        "customerName": "Eleanor Vance",
        "customerEmail": "eleanor.vance@atelier-arch.com",
        "items": [
            {
                "productId": "prod-3",
                "variantId": "var-astral-cognac",
                "title": "Astral Architectural Lounge Chair",
                "colorName": "Tuscan Cognac Leather",
                "thumbnail": "https://images.unsplash.com/photo-1580481077190-73614591e80d",
                "unitPrice": 1290.0,
                "quantity": 1,
                "sellerId": "sel-nordic-craft",
            }
        ],
        "subtotal": 1290.0,
        "shippingFee": 179.0, # Under $2500 threshold for room of choice
        "taxAmount": 106.43,
        "discountAmount": 0.0,
        "totalAmount": 1575.43,
        "deliveryTier": "room_of_choice",
        "shippingAddress": {
            "firstName": "Eleanor",
            "lastName": "Vance",
            "email": "eleanor.vance@atelier-arch.com",
            "phone": "+1 (415) 890-2134",
            "streetAddress": "420 Montgomery Street",
            "city": "San Francisco",
            "stateProvince": "CA",
            "postalCode": "94104",
            "country": "United States",
            "hasStairs": False,
            "hasFreightElevator": True,
        },
    }

    response = client.post("/api/v1/orders", json=order_payload)
    assert response.status_code == 201
    data = response.json()
    assert "id" in data
    assert "orderNumber" in data
    assert data["status"] == "paid"
    assert data["subtotal"] == 1290.0
    assert data["shippingFee"] == 179.0
    assert len(data["items"]) == 1


def test_create_order_authoritative_price_enforcement(client):
    # Attacker submits unitPrice: 1.00 for a $1,290 chair
    tampered_payload = {
        "customerId": "usr-customer-1",
        "customerName": "Tampering Attacker",
        "customerEmail": "attacker@example.com",
        "items": [
            {
                "productId": "prod-3",
                "variantId": "var-astral-cognac",
                "title": "Astral Architectural Lounge Chair",
                "colorName": "Tuscan Cognac Leather",
                "thumbnail": "https://images.unsplash.com/photo-1580481077190-73614591e80d",
                "unitPrice": 1.00, # TAMPERED PRICE
                "quantity": 1,
                "sellerId": "sel-nordic-craft",
            }
        ],
        "subtotal": 1.00,
        "shippingFee": 179.0,
        "taxAmount": 0.08,
        "discountAmount": 0.0,
        "totalAmount": 180.08,
        "deliveryTier": "room_of_choice",
        "shippingAddress": {
            "firstName": "Test",
            "lastName": "Attacker",
            "email": "attacker@example.com",
            "phone": "+1 (555) 000-0000",
            "streetAddress": "1 Fake Way",
            "city": "Nowhere",
            "stateProvince": "CA",
            "postalCode": "90001",
            "country": "United States",
        },
    }

    response = client.post("/api/v1/orders", json=tampered_payload)
    assert response.status_code == 201
    data = response.json()
    # Server MUST override with database authoritative price ($1,290.00)
    assert data["subtotal"] == 1290.0
    assert data["items"][0]["unitPrice"] == 1290.0


def test_create_order_with_valid_coupon(client):
    payload = {
        "customerName": "Eleanor Vance",
        "customerEmail": "eleanor.vance@atelier-arch.com",
        "items": [
            {
                "productId": "prod-3",
                "variantId": "var-astral-cognac",
                "title": "Astral Architectural Lounge Chair",
                "colorName": "Tuscan Cognac Leather",
                "thumbnail": "https://images.unsplash.com/photo-1580481077190-73614591e80d",
                "unitPrice": 1290.0,
                "quantity": 1,
            }
        ],
        "subtotal": 1290.0,
        "shippingFee": 179.0,
        "taxAmount": 95.79,
        "discountAmount": 129.0,
        "totalAmount": 1435.79,
        "deliveryTier": "room_of_choice",
        "couponCode": "ARCHITECT10", # 10% off
        "shippingAddress": {
            "firstName": "Eleanor",
            "lastName": "Vance",
            "email": "eleanor.vance@atelier-arch.com",
            "phone": "+1 (415) 890-2134",
            "streetAddress": "420 Montgomery Street",
            "city": "San Francisco",
            "stateProvince": "CA",
            "postalCode": "94104",
            "country": "United States",
        },
    }
    response = client.post("/api/v1/orders", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["discountAmount"] == 129.0 # 10% of $1290


def test_create_order_expired_coupon_rejected(client):
    payload = {
        "customerName": "Eleanor Vance",
        "customerEmail": "eleanor.vance@atelier-arch.com",
        "items": [
            {
                "productId": "prod-3",
                "variantId": "var-astral-cognac",
                "title": "Astral Architectural Lounge Chair",
                "colorName": "Tuscan Cognac Leather",
                "thumbnail": "https://images.unsplash.com/photo-1580481077190-73614591e80d",
                "unitPrice": 1290.0,
                "quantity": 1,
            }
        ],
        "subtotal": 1290.0,
        "shippingFee": 179.0,
        "taxAmount": 100.0,
        "discountAmount": 0.0,
        "totalAmount": 1569.0,
        "deliveryTier": "room_of_choice",
        "couponCode": "EXPIRED20",
        "shippingAddress": {
            "firstName": "Eleanor",
            "lastName": "Vance",
            "email": "eleanor.vance@atelier-arch.com",
            "phone": "+1 (415) 890-2134",
            "streetAddress": "420 Montgomery Street",
            "city": "San Francisco",
            "stateProvince": "CA",
            "postalCode": "94104",
            "country": "United States",
        },
    }
    response = client.post("/api/v1/orders", json=payload)
    assert response.status_code == 400
    assert "expired" in response.json()["detail"]


def test_order_cancellation_replenishes_stock(client):
    # 1. Check stock of prod-4 Soren credenza variant
    prod_resp = client.get("/api/v1/products/prod-4")
    variant = prod_resp.json()["variants"][0]
    initial_stock = variant["stockQuantity"]

    # 2. Place order for 2 units
    payload = {
        "customerName": "Customer Cancellation Test",
        "customerEmail": "cancel@example.com",
        "items": [
            {
                "productId": "prod-4",
                "variantId": variant["id"],
                "title": "Soren Low-Profile White Oak Credenza",
                "colorName": variant["colorName"],
                "thumbnail": "https://images.unsplash.com/photo-1595428774223",
                "unitPrice": 1850.0,
                "quantity": 2,
            }
        ],
        "subtotal": 3700.0,
        "shippingFee": 0.0,
        "taxAmount": 305.25,
        "discountAmount": 0.0,
        "totalAmount": 4005.25,
        "deliveryTier": "white_glove",
        "shippingAddress": {
            "firstName": "Cancel",
            "lastName": "Tester",
            "email": "cancel@example.com",
            "phone": "+1 555-321-7654",
            "streetAddress": "55 Pine St",
            "city": "Seattle",
            "stateProvince": "WA",
            "postalCode": "98101",
            "country": "United States",
        },
    }
    create_resp = client.post("/api/v1/orders", json=payload)
    assert create_resp.status_code == 201
    order_id = create_resp.json()["id"]

    # Verify stock decremented by 2
    post_order_prod = client.get("/api/v1/products/prod-4")
    assert post_order_prod.json()["variants"][0]["stockQuantity"] == initial_stock - 2

    # 3. Cancel order
    cancel_resp = client.post(f"/api/v1/orders/{order_id}/cancel", json={"reason": "Customer changed room layout."})
    assert cancel_resp.status_code == 200
    assert cancel_resp.json()["status"] == "cancelled"

    # 4. Verify stock replenished back to initial_stock!
    post_cancel_prod = client.get("/api/v1/products/prod-4")
    assert post_cancel_prod.json()["variants"][0]["stockQuantity"] == initial_stock


def test_order_tracking(client):
    response = client.get("/api/v1/orders/ord-sample-1/tracking")
    assert response.status_code == 200
    data = response.json()
    assert "trackingNumber" in data
    assert "carrier" in data
    assert "events" in data
    assert len(data["events"]) >= 1


def test_create_order_insufficient_stock(client):
    order_payload = {
        "customerName": "Test Customer",
        "customerEmail": "test@example.com",
        "items": [
            {
                "productId": "prod-5",
                "variantId": "var-komo-walnut",
                "title": "Komorebi Cloud Platform Bed",
                "colorName": "American Walnut",
                "thumbnail": "https://images.unsplash.com/photo-1505693416388",
                "unitPrice": 2890.0,
                "quantity": 9999, # Exceeds available stock
                "sellerId": "sel-kyoto-minimal",
            }
        ],
        "subtotal": 2890.0 * 9999,
        "shippingFee": 0.0,
        "taxAmount": 100.0,
        "discountAmount": 0.0,
        "totalAmount": 2890.0 * 9999 + 100.0,
        "deliveryTier": "white_glove",
        "shippingAddress": {
            "firstName": "Test",
            "lastName": "Customer",
            "email": "test@example.com",
            "phone": "+1 (555) 000-1111",
            "streetAddress": "123 Main St",
            "city": "Dallas",
            "stateProvince": "TX",
            "postalCode": "75001",
            "country": "United States",
        },
    }

    response = client.post("/api/v1/orders", json=order_payload)
    assert response.status_code == 409
    data = response.json()
    assert "Cannot reserve 9999 unit(s)" in data["detail"]


def test_get_customer_orders(client):
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "eleanor.vance@atelier-arch.com", "password": "LuxuryClient2026!"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["token"]
    response = client.get(
        "/api/v1/orders?customerId=usr-customer-1",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    orders = response.json()
    assert isinstance(orders, list)
    assert len(orders) >= 1
