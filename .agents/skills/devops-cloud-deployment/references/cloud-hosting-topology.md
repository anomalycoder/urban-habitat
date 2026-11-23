# Cloud Infrastructure Topology & Network Boundaries

```
[ Customer Browser ]
        | HTTPS (Port 443)
        v
[ Cloudflare Edge CDN / WAF / DNS / SSL Termination ]
        |
        +------> /assets/* --------> [ Cloudflare R2 / S3 Storage (Static Assets) ]
        |
        +------> /api/* -----------> [ Application Load Balancer / Reverse Proxy ]
                                                     |
                                                     v
                                    [ Container Service: FastAPI Backend ]
                                         |                    |
                         +---------------+                    +---------------+
                         |                                                    |
                         v                                                    v
    [ Managed PostgreSQL (e.g. Supabase/RDS) ]                       [ Managed Redis ]
    - Dedicated VPC Private Subnet                                    - Caching & Rate Limiting
    - PgBouncer Connection Pooling                                    - Session Stores
    - Automated Daily Snapshots & PITR
```

## Security Group Ingress / Egress Rules
- PostgreSQL port `5432` accepts connections **ONLY** from the FastAPI backend private subnet IP range. Public access is disabled.
- Redis port `6379` accepts connections **ONLY** from internal container VPC.
- External internet traffic communicates exclusively with Cloudflare SSL edge.
