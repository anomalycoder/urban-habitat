# Database & Data Engineering Reference Library

## Associated Agent Skill
- Location: `.agents/skills/database-postgresql-ecommerce/`
- Skill Name: `database-postgresql-ecommerce`

## Purpose & When to Use
Use when designing database tables, writing SQL queries, defining foreign keys, optimizing indexes, managing Alembic migrations, and configuring connection pooling.

## Key Principles & Best Practices
1. **Hybrid Normalization**: Strict 3NF relational normalization for financial transactions; JSONB for flexible multi-dimensional furniture specifications.
2. **Explicit Concurrency Locks**: Use `SELECT ... FOR UPDATE` when reserving inventory to guarantee zero-overselling.
3. **Optimized Indexes**: B-tree for primary and foreign keys; GIN with `jsonb_path_ops` for spatial dimensions; Full-Text Search vectors for catalog search.

## References & Deep Dives
- [PostgreSQL Production Schema & DDL Blueprint](../../.agents/skills/database-postgresql-ecommerce/references/schema-ddl-ecommerce.md)
- [Indexing Strategy & EXPLAIN ANALYZE Optimization](../../.agents/skills/database-postgresql-ecommerce/references/indexing-optimization.md)
- [Transactions, ACID Isolation & Row Locks](../../.agents/skills/database-postgresql-ecommerce/references/transactions-concurrency-locks.md)
- [PgBouncer Pooling & Backup/Recovery Runbook](../../.agents/skills/database-postgresql-ecommerce/references/backup-recovery-pgbouncer.md)
