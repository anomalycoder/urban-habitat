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
    response = client.get("/api/v1/orders?customerId=usr-customer-1")
    assert response.status_code == 200
    orders = response.json()
    assert isinstance(orders, list)
    assert len(orders) >= 1
