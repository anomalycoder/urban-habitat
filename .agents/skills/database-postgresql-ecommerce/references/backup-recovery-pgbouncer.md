# PgBouncer Connection Pooling & Disaster Recovery

## 1. PgBouncer Configuration (`pgbouncer.ini`)
In high-throughput e-commerce environments, connection setup latency and RAM consumption can degrade PostgreSQL. PgBouncer sits between FastAPI instances and Postgres:

```ini
[databases]
furniview = host=127.0.0.1 port=5432 dbname=furniview auth_user=postgres

[pgbouncer]
listen_addr = 0.0.0.0
listen_port = 6432
auth_type = scram-sha-256
auth_file = /etc/pgbouncer/userlist.txt
pool_mode = transaction
max_client_conn = 1000
default_pool_size = 25
min_pool_size = 5
reserve_pool_size = 5
reserve_pool_timeout = 5
server_idle_timeout = 600
```

## 2. Automated Daily Backup & WAL Archiving
- Daily logical backup with `pg_dump`:
  ```bash
  pg_dump -Fc -h localhost -U postgres furniview > /backups/furniview_$(date +%Y%m%d_%H%M%S).dump
  ```
- Point-In-Time Recovery (PITR) configuration in `postgresql.conf`:
  ```ini
  wal_level = replica
  archive_mode = on
  archive_command = 'test ! -f /mnt/wal_archive/%f && cp %p /mnt/wal_archive/%f'
  max_wal_senders = 3
  ```
- Fast restore command:
  ```bash
  pg_restore -d furniview -c -v /backups/furniview_20261123.dump
  ```
