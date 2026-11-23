---
name: devops-cloud-deployment
description: >-
  DevOps, Docker containerization, multi-stage builds, GitHub Actions CI/CD pipelines,
  cloud hosting topologies, PostgreSQL deployment, and Sentry error monitoring for FurniView.
---

# DevOps & Cloud Deployment Architecture

## Overview
FurniView is engineered for reproducible, immutable deployments across development, staging, and production environments. Containerized microservices, automated CI/CD validation gates, and infrastructure-as-code ensure high availability and zero-downtime rolling updates.

## DevOps Architecture & Standards

1. **Multi-Stage Containerization (Docker)**:
   - Frontend: Multi-stage Node build generating optimized static assets, served via lightweight Nginx or Caddy with Brotli/Gzip compression.
   - Backend: Distroless or Alpine Python 3.12 image running Uvicorn workers behind Gunicorn process manager.
   - Reference: [Production Dockerfiles & Docker Compose Stack](./references/docker-compose-production.md)

2. **Automated CI/CD Pipeline (GitHub Actions)**:
   - Automated pull-request verification: linting (ESLint, Ruff), strict type checking (tsc, mypy), automated unit and integration tests (Vitest, Pytest).
   - Merge-to-main triggers automated container build, vulnerability scan (Trivy), and deployment.
   - Reference: [GitHub Actions CI/CD Pipeline Blueprint](./references/github-actions-ci-cd.md)

3. **Production Cloud Hosting Topology**:
   - Web / API Tier: Containerized service on AWS ECS / Render / Railway / Fly.io with automated autoscaling.
   - Database Tier: Managed PostgreSQL (Supabase / AWS RDS Aurora) with automated daily snapshots and PgBouncer pooling.
   - Cache Tier: Managed Redis (Upstash / AWS ElastiCache) for session state and rate limiting.
   - CDN & DNS Tier: Cloudflare with edge caching, automated SSL/TLS certificates, DDoS protection, and HSTS.
   - Reference: [Cloud Infrastructure Topology & Network Boundaries](./references/cloud-hosting-topology.md)

4. **Observability & Error Tracking**:
   - Structured JSON logging with request tracing IDs (`X-Request-ID`).
   - Sentry integration across frontend React and backend FastAPI for real-time error tracking and performance transaction tracing.
   - Reference: [Structured Logging & Sentry Monitoring](./references/monitoring-sentry-logging.md)
