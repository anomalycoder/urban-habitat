# Security Engineering Reference Library

## Associated Agent Skill
- Location: `.agents/skills/security-engineering/`
- Skill Name: `security-engineering`

## Purpose & When to Use
Use when implementing authentication, cookie management, input sanitization, API authorization, payment handling, and file uploads.

## Key Principles & Best Practices
1. **OWASP Top 10 Guardrails**: 100% parameterized queries via SQLAlchemy; strict CSP headers; BOLA/IDOR protection.
2. **Cryptographic Integrity**: Argon2id password hashing; JWT stored in `HttpOnly`, `Secure`, `SameSite=Lax` cookies.
3. **PCI-DSS SAQ-A Compliance**: Raw credit card data never touches FurniView servers; processed entirely via Stripe Elements hosted fields.
4. **Presigned Upload Pipeline**: Client uploads photos directly to S3/R2 with content-type and size validation.

## References & Deep Dives
- [OWASP Top 10 Defensive Implementation Guide](../../.agents/skills/security-engineering/references/owasp-top-10-prevention.md)
- [Token Lifecycle, Cookies & Password Hashing](../../.agents/skills/security-engineering/references/auth-cookie-jwt-security.md)
- [Secure S3/Cloudflare R2 Presigned Upload Pipeline](../../.agents/skills/security-engineering/references/secure-file-upload-pipeline.md)
- [PCI-DSS Compliance & Stripe Security Standards](../../.agents/skills/security-engineering/references/pci-dss-stripe-compliance.md)
