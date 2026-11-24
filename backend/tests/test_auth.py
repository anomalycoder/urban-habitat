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


def test_get_me_authenticated(client):
    # Login first
    login_resp = client.post(
        "/api/v1/auth/login",
        json={"email": "eleanor.vance@atelier-arch.com", "password": "LuxuryClient2026!"},
    )
    token = login_resp.json()["token"]

    # Call /me with Bearer token
    me_resp = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "eleanor.vance@atelier-arch.com"
    assert me_resp.json()["role"] == "customer"
