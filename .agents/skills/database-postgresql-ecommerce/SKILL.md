---
name: database-postgresql-ecommerce
description: >-
  PostgreSQL database engineering, 3NF transactional schemas, GIN/B-tree indexing,
  concurrency control with row locks, PgBouncer pooling, and migration strategies for FurniView e-commerce.
---

# PostgreSQL Database & Data Engineering Architecture

## Overview
FurniView utilizes PostgreSQL 16+ as its single source of transactional truth. The database architecture is engineered for high data integrity, sub-millisecond facet filtering, zero-overselling inventory transactions, and seamless schema migrations.

## Core Architectural Pillars

1. **Hybrid Relational + JSONB Modeling**:
   - Strict 3NF relational normalization for money, orders, invoices, users, and core product inventory (`orders`, `order_items`, `inventory_levels`).
   - Structured JSONB columns for flexible, semi-structured furniture metadata (dimensional clearances, material care, multi-angle asset manifests) indexed via PostgreSQL GIN indexes.
   - Reference: [PostgreSQL Production Schema & DDL Blueprint](./references/schema-ddl-ecommerce.md)

2. **Indexing & Query Performance**:
   - B-tree indexes on foreign keys, slug lookups, and timestamps (`created_at DESC`).
   - Composite indexes on high-frequency filter combinations: `(room_category, is_active, base_price)`.
   - GIN indexes with `jsonb_path_ops` for attribute filtering: `CREATE INDEX idx_products_dims ON products USING GIN (dimensions_json jsonb_path_ops);`.
   - PostgreSQL Full-Text Search using `to_tsvector('english', title || ' ' || description)`.
   - Reference: [Indexing Strategy & EXPLAIN ANALYZE Optimization](./references/indexing-optimization.md)

3. **Concurrency Control & Zero-Overselling**:
   - Inventory deduction utilizes explicit row-level locking:
     `SELECT stock_quantity FROM inventory WHERE variant_id = :id FOR UPDATE;`
   - Temporary inventory reservation holds (15-minute checkout lock) to prevent race conditions during peak flash sales or limited artisan drops.
   - Reference: [Transactions, ACID Isolation & Row Locks](./references/transactions-concurrency-locks.md)

4. **Connection Pooling & Disaster Recovery**:
   - Session pooling via PgBouncer or SQLAlchemy async pool (`pool_size=20`, `max_overflow=10`, `pool_pre_ping=True`).
   - Automated write-ahead logging (WAL) archiving and point-in-time recovery (PITR).
   - Reference: [PgBouncer Pooling & Backup/Recovery Runbook](./references/backup-recovery-pgbouncer.md)
