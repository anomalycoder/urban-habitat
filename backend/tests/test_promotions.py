def test_validate_valid_coupon(client):
    response = client.post(
        "/api/v1/promotions/validate-coupon",
        json={"code": "ARCHITECT10", "subtotal": 2500.0},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is True
    assert data["discountValue"] == 10.0
    assert data["discountAmount"] == 250.0 # 10% of $2500


def test_validate_coupon_min_spend_not_met(client):
    response = client.post(
        "/api/v1/promotions/validate-coupon",
        json={"code": "ARCHITECT10", "subtotal": 500.0}, # Below $1000 minimum
    )
    assert response.status_code == 400
    assert "minimum spend" in response.json()["detail"].lower()


def test_validate_coupon_expired(client):
    response = client.post(
        "/api/v1/promotions/validate-coupon",
        json={"code": "EXPIRED20", "subtotal": 1500.0},
    )
    assert response.status_code == 400
    assert "expired" in response.json()["detail"].lower()


def test_validate_coupon_invalid_code(client):
    response = client.post(
        "/api/v1/promotions/validate-coupon",
        json={"code": "NONEXISTENT", "subtotal": 1000.0},
    )
    assert response.status_code == 400
    assert "invalid or does not exist" in response.json()["detail"].lower()


def test_get_active_promotions(client):
    response = client.get("/api/v1/promotions/active")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert any(c["code"] == "ARCHITECT10" for c in data)
