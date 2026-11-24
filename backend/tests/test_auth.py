import pytest
import uuid


def test_login_success(client):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "director@furniview.com", "password": "FurniViewAdmin2026!"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "token" in data
    assert data["user"]["email"] == "director@furniview.com"
    assert data["user"]["role"] == "admin"
    assert "access_token" in response.cookies


def test_login_invalid_password(client):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "director@furniview.com", "password": "WrongPassword!"},
    )
    assert response.status_code == 401
    assert "Invalid email or password" in response.json()["detail"]


def test_register_customer(client):
    unique_email = f"client_{uuid.uuid4().hex[:8]}@example.com"
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": unique_email,
            "password": "SecurePassword123!",
            "full_name": "Test Client",
            "role": "customer",
            "phone": "+1 (555) 234-5678",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["user"]["email"] == unique_email
    assert data["user"]["role"] == "customer"
    assert "token" in data


def test_register_duplicate_email_conflict(client):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "eleanor.vance@atelier-arch.com", # Already exists
            "password": "AnotherPassword123!",
            "full_name": "Duplicate Eleanor",
            "role": "customer",
        },
    )
    assert response.status_code == 409
    assert "already exists" in response.json()["detail"]


def test_get_me_authenticated(client):
    login_resp = client.post(
        "/api/v1/auth/login",
        json={"email": "eleanor.vance@atelier-arch.com", "password": "LuxuryClient2026!"},
    )
    token = login_resp.json()["token"]

    me_resp = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "eleanor.vance@atelier-arch.com"
    assert me_resp.json()["role"] == "customer"


def test_update_profile(client):
    login_resp = client.post(
        "/api/v1/auth/login",
        json={"email": "eleanor.vance@atelier-arch.com", "password": "LuxuryClient2026!"},
    )
    token = login_resp.json()["token"]

    update_resp = client.put(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
        json={"full_name": "Eleanor Vance (Senior Partner)", "phone": "+1 (415) 890-9999"},
    )
    assert update_resp.status_code == 200
    assert update_resp.json()["fullName"] == "Eleanor Vance (Senior Partner)"
    assert update_resp.json()["phone"] == "+1 (415) 890-9999"


def test_refresh_token_flow(client):
    login_resp = client.post(
        "/api/v1/auth/login",
        json={"email": "eleanor.vance@atelier-arch.com", "password": "LuxuryClient2026!"},
    )
    refresh_tok = login_resp.json()["refreshToken"]

    refresh_resp = client.post(
        "/api/v1/auth/refresh-token",
        json={"refreshToken": refresh_tok},
    )
    assert refresh_resp.status_code == 200
    assert "token" in refresh_resp.json()
    assert "refreshToken" in refresh_resp.json()


def test_password_reset_flow(client):
    # Request reset
    req_resp = client.post(
        "/api/v1/auth/password-reset-request",
        json={"email": "eleanor.vance@atelier-arch.com"},
    )
    assert req_resp.status_code == 200
    reset_token = req_resp.json()["resetToken"]

    # Confirm reset
    new_pw = "NewLuxuryPassword2026!"
    confirm_resp = client.post(
        "/api/v1/auth/password-reset-confirm",
        json={"token": reset_token, "newPassword": new_pw},
    )
    assert confirm_resp.status_code == 200

    # Verify login with new password
    login_resp = client.post(
        "/api/v1/auth/login",
        json={"email": "eleanor.vance@atelier-arch.com", "password": new_pw},
    )
    assert login_resp.status_code == 200

    # Reset back to original password for other tests
    client.post(
        "/api/v1/auth/password-reset-request",
        json={"email": "eleanor.vance@atelier-arch.com"},
    )
    reset_token_2 = client.post("/api/v1/auth/password-reset-request", json={"email": "eleanor.vance@atelier-arch.com"}).json()["resetToken"]
    client.post("/api/v1/auth/password-reset-confirm", json={"token": reset_token_2, "newPassword": "LuxuryClient2026!"})


def test_customer_address_management(client):
    login_resp = client.post(
        "/api/v1/auth/login",
        json={"email": "eleanor.vance@atelier-arch.com", "password": "LuxuryClient2026!"},
    )
    token = login_resp.json()["token"]
    auth_header = {"Authorization": f"Bearer {token}"}

    # Add address
    addr_payload = {
        "first_name": "Eleanor",
        "last_name": "Vance",
        "phone": "+1 415 890 2134",
        "street_address": "888 Howard Street",
        "apartment_suite": "Loft 4A",
        "city": "San Francisco",
        "state_province": "CA",
        "postal_code": "94103",
        "country": "United States",
        "has_stairs": False,
        "has_freight_elevator": True,
        "delivery_notes": "Ring unit 4A callbox.",
    }
    create_resp = client.post("/api/v1/auth/addresses", headers=auth_header, json=addr_payload)
    assert create_resp.status_code == 201
    addr_id = create_resp.json()["id"]

    # List addresses
    list_resp = client.get("/api/v1/auth/addresses", headers=auth_header)
    assert list_resp.status_code == 200
    addresses = list_resp.json()
    assert any(a["id"] == addr_id for a in addresses)

    # Delete address
    del_resp = client.delete(f"/api/v1/auth/addresses/{addr_id}", headers=auth_header)
    assert del_resp.status_code == 200
