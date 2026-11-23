# DevOps & Cloud Deployment Reference Library

## Associated Agent Skill
- Location: `.agents/skills/devops-cloud-deployment/`
- Skill Name: `devops-cloud-deployment`

## Purpose & When to Use
Use when configuring Docker containers, writing GitHub Actions workflows, setting up cloud hosting environments, managing PostgreSQL instances, and configuring Sentry monitoring.

## Key Principles & Best Practices
1. **Multi-Stage Builds**: Minimalist production containers (Alpine/distroless) running as non-root users.
2. **Automated CI Gates**: PRs must pass linting, type-checking, and test suites before merge.
3. **Cloud Infrastructure Topology**: Cloudflare Edge SSL -> Load Balancer -> FastAPI Containers -> Managed Postgres (Private Subnet) + Managed Redis.

## References & Deep Dives
- [Production Dockerfiles & Docker Compose Stack](../../.agents/skills/devops-cloud-deployment/references/docker-compose-production.md)
- [GitHub Actions CI/CD Pipeline Blueprint](../../.agents/skills/devops-cloud-deployment/references/github-actions-ci-cd.md)
- [Structured Logging & Sentry Monitoring](../../.agents/skills/devops-cloud-deployment/references/monitoring-sentry-logging.md)
- [Cloud Infrastructure Topology & Network Boundaries](../../.agents/skills/devops-cloud-deployment/references/cloud-hosting-topology.md)
