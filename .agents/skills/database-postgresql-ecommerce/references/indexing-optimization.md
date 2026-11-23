# Indexing Strategy & EXPLAIN ANALYZE Optimization

## 1. Index Definitions
```sql
-- Fast single-product lookup by slug
CREATE INDEX idx_products_slug ON products (slug);

-- Catalog filtering composite index
CREATE INDEX idx_products_catalog_filter 
ON products (room_category, is_active, base_price);

-- Variant join optimization
CREATE INDEX idx_variants_product_id ON product_variants (product_id);

-- User order history lookup
CREATE INDEX idx_orders_user_created ON orders (user_id, created_at DESC);

-- GIN index for JSONB dimensional queries
CREATE INDEX idx_products_dimensions_gin 
ON products USING GIN (dimensions_json jsonb_path_ops);

-- Full-Text Search trigger and GIN index
CREATE OR REPLACE FUNCTION products_tsvector_trigger() RETURNS trigger AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.description, '')), 'B');
  RETURN NEW;
END
$$ LANGUAGE plpgsql;

CREATE TRIGGER tsvectorupdate BEFORE INSERT OR UPDATE
ON products FOR EACH ROW EXECUTE FUNCTION products_tsvector_trigger();

CREATE INDEX idx_products_search ON products USING GIN (search_vector);
```

## 2. EXPLAIN ANALYZE Query Diagnostics
Before deploying complex queries, verify query execution plans:
```sql
EXPLAIN (ANALYZE, BUFFERS, COSTS)
SELECT p.id, p.title, p.base_price, v.id as variant_id, v.color_name
FROM products p
JOIN product_variants v ON p.id = v.product_id
WHERE p.room_category = 'living' 
  AND p.is_active = true 
  AND (p.dimensions_json->>'width')::int <= 90
ORDER BY p.base_price ASC
LIMIT 20;
```
Verify that `Index Scan` or `Bitmap Index Scan` is chosen over `Seq Scan` on large tables.
