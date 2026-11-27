# FurniView — Authentication & Security Audit Report

## 1. Vulnerabilities Identified Prior to Remediation

1. **Exposed Hardcoded Credentials & Admin Bypass in Frontend Bundle**:
   - `src/services/mockData.ts` previously shipped `INITIAL_USERS` containing administrator (`director@furniview.com`), seller (`marcus@nordic-craft.no`), and customer (`eleanor.vance@atelier-arch.com`) identities and phone numbers directly in frontend JavaScript.
   - `src/features/admin/AdminLoginView.tsx` contained hardcoded plaintext password fallbacks (`FurniViewAdmin2026!` and `AdminPass123!`) and hardcoded admin email placeholder (`director@furniview.com`).
   - `src/stores/authStore.ts` exposed `switchUserRole(role)`, permitting instant client-side impersonation of `admin` and `seller` roles without server authentication, and auto-initialized authenticated as a hardcoded customer.
   - `src/components/layout/Header.tsx` and `ProfileDropdown` previously rendered public admin login pills, role switchers, and credentials in customer navigation.

2. **Public Registration Privilege Escalation (`POST /api/v1/auth/register`)**:
   - `backend/app/services/auth_service.py` previously accepted any `role` string from the request body (`UserCreate.role`), enabling an attacker to register with `{"role": "admin"}` and receive an active administrator JWT.

3. **Password Reset Token Exposure Risk**:
   - `POST /api/v1/auth/password-reset-request` previously always returned `resetToken` in the JSON payload regardless of `ENVIRONMENT`.

4. **Missing Ownership Enforcement on User Orders & Unauthenticated Account Views**:
   - `CustomerAccountView` rendered unauthenticated mock customer details when no server session existed.
   - `backend/app/api/v1/endpoints/orders.py` lacked dedicated `/orders/me`, return authorization, and ownership verification when authenticated users queried or cancelled user-owned orders.

5. **Client-Side Cart & Wishlist Without Authoritative Backend Sync**:
   - Cart and wishlist lacked FastAPI endpoints (`/api/v1/cart`, `/api/v1/wishlist`) for authoritative server pricing, stock checks, and authenticated persistence.

---

## 2. Security Fixes Implemented

### Frontend Hardening
- **Removed `INITIAL_USERS` and Plaintext Passwords**: Deleted `INITIAL_USERS` from `src/services/mockData.ts`, deleted `src/features/admin/AdminLoginView.tsx`, and scrubbed hardcoded user/admin emails from `MultiStepCheckout.tsx` and storefront components.
- **Removed Auth Bypass (`switchUserRole`)**: Replaced `src/stores/authStore.ts` with server-backed `login()`, `register()`, `logout()`, `hydrateSession()` (via `GET /api/v1/auth/me` reading `HttpOnly` JWT cookies), and `expireSession()`. Application state initializes unauthenticated (`currentUser: null`, `activeRole: null`).
- **Unified Server-Authenticated Login (`admin login` directly inside unified Login)**: All roles (`customer`, `seller`, `admin`) authenticate via `POST /api/v1/auth/login` using Argon2id password verification. Role-based view routing (`AdminDashboard`, `SellerDashboard`, or storefront) happens strictly from the authoritative `user.role` returned by the backend.
- **Guest Privacy & Route Protection**: Guests can save wishlist items and add to cart in browser storage without forcing login, while `CustomerAccountView`, `SellerDashboard`, and `AdminDashboard` enforce authenticated role guards in `src/App.tsx`.
- **Verification Audit**: Ran `Select-String` across `src/` verifying zero hardcoded passwords, admin emails, or `switchUserRole` / `INITIAL_USERS` references remain in application source.

### Backend Hardening
- **Registration Role Whitelist (`backend/app/services/auth_service.py`)**: Restricted public registration strictly to `{"customer", "seller"}`. Attempts to supply `"admin"` or `"superadmin"` raise `PermissionDeniedException` (`403 Forbidden`), verified by `test_public_registration_blocks_admin_privilege_escalation`.
- **Environment-Managed Seed Passwords (`backend/app/database/seed.py`)**: Updated database seed script to load `SEED_ADMIN_PASSWORD`, `SEED_SELLER_PASSWORD`, and `SEED_CUSTOMER_PASSWORD` from environment variables (with safe fallback permitted only when `settings.ENVIRONMENT` is `"development"` or `"test"`, raising `RuntimeError` if omitted in production).
- **Reset Token Containment (`backend/app/api/v1/endpoints/auth.py`)**: Gated `resetToken` inclusion in `password-reset-request` strictly to `settings.ENVIRONMENT in ("development", "test")`.
- **Protected Account & Order Operations**:
  - Added `GET /api/v1/orders/me`, `POST /api/v1/orders/{id}/return`, `GET /api/v1/orders/{id}/invoice` protected via `Depends(get_current_user)` and ownership verification (`403` on cross-user access).
  - Enforced owner verification on `cancel_order` and `list_orders` when a user-owned order is accessed by an authenticated session.
  - Added `POST /api/v1/auth/change-password` verifying current Argon2id password before updating.

---

## 3. Environment & Admin Login Configuration

- Authentication uses server-side Argon2id hashing (`time_cost=3`, `memory_cost=65536`, `parallelism=4`) and `HttpOnly`, `SameSite=Lax` JWT cookies configured via `backend/.env` (`SECRET_KEY`, `ENVIRONMENT`, `SEED_ADMIN_PASSWORD`, `SEED_SELLER_PASSWORD`, `SEED_CUSTOMER_PASSWORD`).
- Administrators sign in directly on the unified Sign-In screen (`/login` or `/admin` → `AuthPage`), where the server verifies credentials and redirects into `AdminDashboard` automatically upon `"admin"` role confirmation.
