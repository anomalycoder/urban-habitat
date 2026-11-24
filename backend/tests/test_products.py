def test_list_products_all(client):
    response = client.get("/api/v1/products")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data
    # Prod-7 is from unapproved seller, so 7 approved products
    assert data["total"] >= 7
    assert len(data["items"]) >= 7


def test_filter_products_by_room(client):
    response = client.get("/api/v1/products?roomCategory=dining")
    assert response.status_code == 200
    data = response.json()
    assert all(item["roomCategory"] == "dining" for item in data["items"])
    assert any(item["title"] == "Kyoto Minimalist Solid White Oak Dining Table" for item in data["items"])


def test_filter_products_by_price(client):
    response = client.get("/api/v1/products?minPrice=3000")
    assert response.status_code == 200
    data = response.json()
    assert all(item["basePrice"] >= 3000 for item in data["items"])
    assert any("Sora" in item["title"] for item in data["items"])


def test_get_product_by_slug(client):
    response = client.get("/api/v1/products/slug/sora-sculptural-boucle-sectional")
    assert response.status_code == 200
    data = response.json()
    assert data["slug"] == "sora-sculptural-boucle-sectional"
    assert data["basePrice"] == 3850.0
    assert len(data["variants"]) == 2
    assert "dimensions" in data
    assert "materials" in data
    assert data["materials"]["martindaleRubCount"] == 55000


def test_get_related_products(client):
    response = client.get("/api/v1/products/prod-1/related")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) <= 4
