# Extensible Schema & API Contracts for AI

## Database Table DDL (Prepared for Phase 2)
```sql
CREATE TABLE IF NOT EXISTS room_preview_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id VARCHAR(128) NOT NULL,
    product_variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    original_image_url VARCHAR(512) NOT NULL,
    processed_image_url VARCHAR(512),
    status VARCHAR(32) NOT NULL DEFAULT 'queued', -- queued, processing, completed, failed
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_room_preview_user ON room_preview_jobs (user_id, session_id);
```
This table can remain unmigrated or inert during Phase 1, ready for instant activation when AI integration begins.
