import uuid


def _login_as(client, email: str, password: str) -> str:
    resp = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200
    return resp.json()["token"]


def test_public_registration_blocks_admin_privilege_escalation(client):
    unique_email = f"attacker_{uuid.uuid4().hex[:8]}@example.com"
    resp = client.post(
        "/api/v1/auth/register",
        json={
            "email": unique_email,
            "password": "StrongPassword123!",
            "full_name": "Escalation Attempt",
            "role": "admin",
        },
    )
    assert resp.status_code == 403


def test_wishlist_requires_authentication_and_persists_without_duplicates(client):
    unauth = client.get("/api/v1/wishlist")
    assert unauth.status_code == 401

    token = _login_as(client, "eleanor.vance@atelier-arch.com", "LuxuryClient2026!")
    headers = {"Authorization": f"Bearer {token}"}

    # Add prod-1 twice -> prevents duplicate
    r1 = client.post("/api/v1/wishlist/items/prod-1", headers=headers)
    assert r1.status_code == 200
    assert r1.json()["count"] == 1

    r2 = client.post("/api/v1/wishlist/items/prod-1", headers=headers)
    assert r2.status_code == 200
    assert r2.json()["count"] == 1

    # Sync guest items merges cleanly
    r3 = client.post(
        "/api/v1/wishlist/sync",
        headers=headers,
        json={"productIds": ["prod-1", "prod-3"]},
    )
    assert r3.status_code == 200
    assert r3.json()["count"] == 2

    # Remove item
    r4 = client.delete("/api/v1/wishlist/items/prod-1", headers=headers)
    assert r4.status_code == 200
    assert r4.json()["count"] == 1


def test_cart_authoritative_pricing_stock_validation_and_sync(client):
    token = _login_as(client, "eleanor.vance@atelier-arch.com", "LuxuryClient2026!")
    headers = {"Authorization": f"Bearer {token}"}

    # Clear cart first
    client.delete("/api/v1/cart", headers=headers)

    # Add Astral chair ($1,290) qty 1
    add_resp = client.post(
        "/api/v1/cart/items?deliveryTier=room_of_choice",
        headers=headers,
        json={"productId": "prod-3", "variantId": "var-astral-cognac", "quantity": 1},
    )
    assert add_resp.status_code == 200
    data = add_resp.json()
    assert data["subtotal"] == 1290.0
    assert data["shippingFee"] == 179.0

    # Reject out-of-stock / excessive quantity
    over_resp = client.patch(
        "/api/v1/cart/items/var-astral-cognac",
        headers=headers,
        json={"quantity": 999},
    )
    assert over_resp.status_code == 409

    # Update to qty 2 ($2,580 -> unlocks free Room of Choice freight >= $2,500)
    upd_resp = client.patch(
        "/api/v1/cart/items/var-astral-cognac?deliveryTier=room_of_choice",
        headers=headers,
        json={"quantity": 2},
    )
    assert upd_resp.status_code == 200
    assert upd_resp.json()["subtotal"] == 2580.0
    assert upd_resp.json()["shippingFee"] == 0.0


def test_orders_me_requires_auth_and_resolves_valid_thumbnails(client):
    assert client.get("/api/v1/orders/me").status_code == 401

    token = _login_as(client, "eleanor.vance@atelier-arch.com", "LuxuryClient2026!")
    headers = {"Authorization": f"Bearer {token}"}
    resp = client.get("/api/v1/orders/me", headers=headers)
    assert resp.status_code == 200
    orders = resp.json()
    assert len(orders) >= 1
    assert orders[0]["items"][0]["thumbnail"].startswith("/")



def test_review_verified_purchase_requires_matching_order(client):
    # 1. Unauthenticated / non-purchaser review must not be marked verifiedPurchase=True
    unverified_res = client.post(
        "/api/v1/reviews",
        json={
            "productId": "prod-1",
            "productTitle": "Sora Sculptural Bouclé Sectional",
            "authorName": "Guest Reviewer",
            "rating": 5,
            "title": "Looks nice",
            "content": "Saw it in a showroom.",
        },
    )
    assert unverified_res.status_code == 201
    assert unverified_res.json()["verifiedPurchase"] is False

    # 2. Newly registered buyer who has NOT bought prod-2 gets verifiedPurchase=False
    unique_email = f"reviewer_{uuid.uuid4().hex[:8]}@example.com"
    reg_res = client.post(
        "/api/v1/auth/register",
        json={
            "email": unique_email,
            "password": "StrongPassword123!",
            "full_name": "Reviewer Buyer",
            "role": "customer",
        },
    )
    assert reg_res.status_code == 201
    reg_data = reg_res.json()
    buyer_id = reg_data["user"]["id"]
    headers = {"Authorization": f"Bearer {reg_data['token']}"}

    not_bought_res = client.post(
        "/api/v1/reviews",
        headers=headers,
        json={
            "productId": "prod-2",
            "productTitle": "Kyoto Solid Oak Dining Table",
            "authorName": "Reviewer Buyer",
            "rating": 4,
            "title": "Nice profile",
            "content": "Have not ordered yet.",
        },
    )
    assert not_bought_res.status_code == 201
    assert not_bought_res.json()["verifiedPurchase"] is False

    # 3. Purchase prod-3 as that buyer, then review prod-3 -> verifiedPurchase=True
    order_res = client.post(
        "/api/v1/orders",
        headers=headers,
        json={
            "customerId": buyer_id,
            "customerName": "Reviewer Buyer",
            "customerEmail": unique_email,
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
            "shippingFee": 179.0,
            "taxAmount": 106.43,
            "discountAmount": 0.0,
            "totalAmount": 1575.43,
            "deliveryTier": "room_of_choice",
            "shippingAddress": {
                "firstName": "Reviewer",
                "lastName": "Buyer",
                "email": unique_email,
                "phone": "415-555-0199",
                "streetAddress": "450 Sutter St",
                "city": "San Francisco",
                "stateProvince": "CA",
                "postalCode": "94108",
                "country": "United States",
                "hasStairs": False,
                "hasFreightElevator": True,
            },
        },
    )
    assert order_res.status_code in (200, 201)

    verified_res = client.post(
        "/api/v1/reviews",
        headers=headers,
        json={
            "productId": "prod-3",
            "productTitle": "Astral Architectural Lounge Chair",
            "authorName": "Reviewer Buyer",
            "rating": 5,
            "title": "Heirloom build",
            "content": "Arrived in perfect condition.",
        },
    )
    assert verified_res.status_code == 201
    assert verified_res.json()["verifiedPurchase"] is True



def test_orders_and_review_replies_enforce_auth_and_rbac(client):
    # Anonymous callers must not read orders, update order status, or reply to reviews
    assert client.get("/api/v1/orders").status_code == 401
    assert client.get("/api/v1/orders/ord-sample-1").status_code == 401
    assert (
        client.patch(
            "/api/v1/orders/ord-sample-1/status",
            json={"status": "delivered"},
        ).status_code
        == 401
    )
    assert (
        client.post(
            "/api/v1/reviews/rev-1/reply",
            json={"reply": "Unauthorized reply"},
        ).status_code
        == 401
    )

    # Customer cannot update order status or reply to reviews
    token = _login_as(client, "eleanor.vance@atelier-arch.com", "LuxuryClient2026!")
    headers = {"Authorization": f"Bearer {token}"}
    assert (
        client.patch(
            "/api/v1/orders/ord-sample-1/status",
            headers=headers,
            json={"status": "delivered"},
        ).status_code
        == 403
    )
    assert (
        client.post(
            "/api/v1/reviews/rev-1/reply",
            headers=headers,
            json={"reply": "Customer pretending to be seller"},
        ).status_code
        == 403
    )


def test_payment_intent_authoritative_amount_idempotency_and_webhook_signature(client):
    import hashlib
    import hmac
    import json
    from backend.app.core.config import settings

    token = _login_as(client, "eleanor.vance@atelier-arch.com", "LuxuryClient2026!")
    headers = {"Authorization": f"Bearer {token}"}

    # Tampered amount ($1.00) must be overridden by server-side order.total_amount
    idem_key = f"idem_{uuid.uuid4().hex[:10]}"
    intent_res = client.post(
        "/api/v1/payments/create-intent",
        headers=headers,
        json={
            "orderId": "ord-sample-1",
            "amount": 1.0,
            "currency": "usd",
            "idempotencyKey": idem_key,
        },
    )
    assert intent_res.status_code == 200
    data = intent_res.json()
    assert data["amount"] > 100.0
    assert data["status"] == "requires_payment_method"

    # Re-sending same idempotencyKey returns identical intent ID
    dup_res = client.post(
        "/api/v1/payments/create-intent",
        headers=headers,
        json={
            "orderId": "ord-sample-1",
            "amount": 1.0,
            "currency": "usd",
            "idempotencyKey": idem_key,
        },
    )
    assert dup_res.status_code == 200
    assert dup_res.json()["paymentIntentId"] == data["paymentIntentId"]

    # Webhook with invalid signature must be rejected with 400
    payload_bytes = json.dumps(
        {
            "type": "payment_intent.succeeded",
            "data": {"object": {"id": data["paymentIntentId"]}},
        }
    ).encode("utf-8")
    bad_sig_res = client.post(
        "/api/v1/payments/webhook",
        content=payload_bytes,
        headers={"Stripe-Signature": "t=12345,v1=deadbeef", "Content-Type": "application/json"},
    )
    assert bad_sig_res.status_code == 400

    # Valid signed webhook succeeds idempotently
    ts = "1700000000"
    sig = hmac.new(
        settings.STRIPE_WEBHOOK_SECRET.encode("utf-8"),
        f"{ts}.{payload_bytes.decode('utf-8')}".encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()
    good_res = client.post(
        "/api/v1/payments/webhook",
        content=payload_bytes,
        headers={"Stripe-Signature": f"t={ts},v1={sig}", "Content-Type": "application/json"},
    )
    assert good_res.status_code == 200
    assert good_res.json()["received"] is True
