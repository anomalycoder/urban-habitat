import pytest


def get_admin_token(client):
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": "director@furniview.com", "password": "FurniViewAdmin2026!"},
    )
    return resp.json()["token"]


def get_seller_token(client, email="marcus@nordic-craft.no"):
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "ArtisanWorkshop2026!"},
    )
    return resp.json()["token"]


def get_customer_token(client):
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": "eleanor.vance@atelier-arch.com", "password": "LuxuryClient2026!"},
    )
    return resp.json()["token"]


def test_get_sellers(client):
    response = client.get("/api/v1/sellers")
    assert response.status_code == 200
    sellers = response.json()
    assert len(sellers) >= 3
    assert any(s["businessName"] == "Nordic Atelier Oslo" for s in sellers)


def test_update_product_inventory_by_owner(client):
    token = get_seller_token(client, "marcus@nordic-craft.no")
    response = client.patch(
        "/api/v1/sellers/products/prod-1/variants/var-sora-ivory/inventory",
        headers={"Authorization": f"Bearer {token}"},
        json={"newStock": 25},
    )
    assert response.status_code == 200
    assert response.json()["newStock"] == 25

    # Check updated stock in public catalog
    prod_resp = client.get("/api/v1/products/prod-1")
    variant = next(v for v in prod_resp.json()["variants"] if v["id"] == "var-sora-ivory")
    assert variant["stockQuantity"] == 25


def test_update_product_inventory_bola_rejection(client):
    # Seller 2 (Kenji Kyoto) attempts to modify Seller 1's product (prod-1 Sora Sectional)
    token = get_seller_token(client, "kenji@kyoto-woodcraft.jp")
    response = client.patch(
        "/api/v1/sellers/products/prod-1/variants/var-sora-ivory/inventory",
        headers={"Authorization": f"Bearer {token}"},
        json={"newStock": 999},
    )
    # Must be rejected with 403 Forbidden!
    assert response.status_code == 403
    assert "Access denied" in response.json()["detail"]


def test_seller_orders_isolation(client):
    # Seller 1 can access own orders
    token_1 = get_seller_token(client, "marcus@nordic-craft.no")
    resp_1 = client.get(
        "/api/v1/sellers/sel-nordic-craft/orders",
        headers={"Authorization": f"Bearer {token_1}"},
    )
    assert resp_1.status_code == 200

    # Seller 2 attempts to snoop Seller 1's orders -> 403 Forbidden!
    token_2 = get_seller_token(client, "kenji@kyoto-woodcraft.jp")
    resp_2 = client.get(
        "/api/v1/sellers/sel-nordic-craft/orders",
        headers={"Authorization": f"Bearer {token_2}"},
    )
    assert resp_2.status_code == 403
    assert "Access denied" in resp_2.json()["detail"]


def test_admin_rbac_enforcement(client):
    # Customer attempts to verify seller -> 403 Forbidden
    cust_token = get_customer_token(client)
    forbidden_resp = client.patch(
        "/api/v1/admin/sellers/sel-tuscany-stone/verify",
        headers={"Authorization": f"Bearer {cust_token}"},
        json={"approve": True},
    )
    assert forbidden_resp.status_code == 403

    # Admin verifies seller -> 200 OK
    admin_token = get_admin_token(client)
    ok_resp = client.patch(
        "/api/v1/admin/sellers/sel-tuscany-stone/verify",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"approve": True},
    )
    assert ok_resp.status_code == 200
    assert ok_resp.json()["isVerified"] is True


def test_admin_update_commission(client):
    admin_token = get_admin_token(client)
    response = client.patch(
        "/api/v1/admin/sellers/sel-nordic-craft/commission",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"commissionRate": 0.12},
    )
    assert response.status_code == 200
    assert response.json()["commissionRate"] == 0.12


def test_admin_analytics(client):
    admin_token = get_admin_token(client)
    response = client.get(
        "/api/v1/admin/analytics",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "grossMerchandiseVolume" in data
    assert "platformNetRevenue" in data
    assert "activeSellersCount" in data


def test_reviews_flow(client):
    # Get reviews for prod-1
    rev_resp = client.get("/api/v1/reviews/products/prod-1")
    assert rev_resp.status_code == 200
    reviews = rev_resp.json()
    assert len(reviews) >= 1

    # Post a new review
    new_rev = {
        "productId": "prod-1",
        "productTitle": "Sora Sculptural Bouclé Sectional",
        "authorName": "Interior Studio SF",
        "rating": 5,
        "title": "Stunning sculptural centerpiece",
        "content": "Arrived securely crated with white-glove setup. Exceeded client expectations.",
    }
    create_resp = client.post("/api/v1/reviews", json=new_rev)
    assert create_resp.status_code == 201
    assert create_resp.json()["authorName"] == "Interior Studio SF"
