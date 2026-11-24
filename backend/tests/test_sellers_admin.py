def test_get_sellers(client):
    response = client.get("/api/v1/sellers")
    assert response.status_code == 200
    sellers = response.json()
    assert len(sellers) >= 3
    assert any(s["businessName"] == "Nordic Atelier Oslo" for s in sellers)


def test_update_product_inventory(client):
    response = client.patch(
        "/api/v1/sellers/products/prod-1/variants/var-sora-ivory/inventory",
        json={"newStock": 25},
    )
    assert response.status_code == 200
    assert response.json()["newStock"] == 25

    # Check updated stock in catalog
    prod_resp = client.get("/api/v1/products/prod-1")
    variant = next(v for v in prod_resp.json()["variants"] if v["id"] == "var-sora-ivory")
    assert variant["stockQuantity"] == 25


def test_admin_verify_seller(client):
    # Verify seller 3 (Carrara & Terracotta Studio)
    response = client.patch(
        "/api/v1/admin/sellers/sel-tuscany-stone/verify",
        json={"approve": True},
    )
    assert response.status_code == 200
    assert response.json()["isVerified"] is True

    # Check seller profile status
    profile_resp = client.get("/api/v1/sellers/sel-tuscany-stone/profile")
    assert profile_resp.json()["isVerified"] is True
    assert profile_resp.json()["payoutStatus"] == "active"


def test_admin_update_commission(client):
    response = client.patch(
        "/api/v1/admin/sellers/sel-nordic-craft/commission",
        json={"commissionRate": 0.12},
    )
    assert response.status_code == 200
    assert response.json()["commissionRate"] == 0.12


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
