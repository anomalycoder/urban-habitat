---
name: security-engineering
description: >-
  Security engineering standards: OWASP Top 10, API Security Top 10, Argon2 hashing,
  HttpOnly SameSite cookies, CORS whitelisting, PCI-DSS Stripe compliance, and secure presigned uploads.
---

# Security Engineering Standards & Defensive Architecture

## Overview
FurniView processes high-value luxury e-commerce transactions and personal customer shipping data. Security is engineered as an active, continuous layer covering cryptographic storage, authentication token security, network boundaries, and payment compliance.

## Core Security Mandates

1. **OWASP Top 10 & API Security Guardrails**:
   - **Zero SQLi**: 100% of queries executed through parameterized SQLAlchemy ORM or Core statements. Raw string concatenation in queries is strictly prohibited.
   - **Zero XSS**: Strict Content Security Policy (CSP) headers; React JSX automatic escaping; sanitize user-generated review HTML using DOMPurify.
   - **Broken Object Level Authorization (BOLA/IDOR)**: Every endpoint updating or retrieving an order or profile must verify that the requesting user owns the resource or holds `admin` role.
   - Reference: [OWASP Top 10 Defensive Implementation Guide](./references/owasp-top-10-prevention.md)

2. **Authentication Token & Cookie Security**:
   - Store JWT access tokens in `HttpOnly`, `Secure`, `SameSite=Lax` cookies. Never write access tokens to `localStorage` or `sessionStorage` where malicious XSS scripts can exfiltrate them.
   - Password hashing strictly via **Argon2id** with memory-hard cost parameters.
   - Reference: [Token Lifecycle, Cookies & Password Hashing](./references/auth-cookie-jwt-security.md)

3. **PCI-DSS Compliance & Payment Security**:
   - FurniView complies with PCI-DSS SAQ-A: Raw credit card numbers, CVVs, and expiration dates NEVER touch FurniView backend servers.
   - All card input collection occurs inside Stripe Elements hosted iframes directly communicating with Stripe.
   - Reference: [PCI-DSS Compliance & Stripe Security](./references/pci-dss-stripe-compliance.md)

4. **Secure File Upload Pipeline (Product & Room Photos)**:
   - File uploads bypass the application server: Client requests pre-signed upload URLs with strict MIME type whitelist (`image/jpeg`, `image/png`, `image/webp`) and size cap (max 10MB).
   - Magic byte header inspection validates genuine image content before public indexing.
   - Reference: [Secure S3/R2 Presigned Upload Pipeline](./references/secure-file-upload-pipeline.md)
