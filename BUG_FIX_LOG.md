# FurniView — Bug Fix & Remediation Log (Phase 5)

## 1. Overview
This log documents all defects, vulnerabilities, and configuration discrepancies identified during the comprehensive Phase 5 Quality Assurance, Integration, Security & Performance Validation cycle, along with root causes, remediation diffs, and verification procedures.

---

## 2. Comprehensive Bug Fix Matrix

| Defect ID | Severity | Component | Summary | Status |
| :--- | :---: | :--- | :--- | :---: |
| **BUG-001** | **CRITICAL** | Backend (`order_service.py`) | Concurrency overselling race condition during simultaneous checkouts | **RESOLVED** |
| **BUG-002** | **CRITICAL** | Backend (`order_service.py`) | Client-side price tampering vulnerability permitting arbitrary unit pricing | **RESOLVED** |
| **BUG-003** | **HIGH** | Backend (`sellers.py`) | BOLA / IDOR vulnerability permitting cross-seller catalog and inventory modification | **RESOLVED** |
| **BUG-004** | **HIGH** | Backend (`admin.py`) | Broken Function Level Authorization allowing non-admin access to admin telemetry | **RESOLVED** |
| **BUG-005** | **MEDIUM** | Backend (`order_service.py`) | Duplicate `order_number` collision failure on subsequent checkout creation | **RESOLVED** |
| **BUG-006** | **MEDIUM** | Backend (`orders.py`) | Order cancellation returning 422 Unprocessable Entity due to inherited schema requirement | **RESOLVED** |
| **BUG-007** | **HIGH** | Backend (`auth.py`, `promotions.py`) | Missing profile editing, token refresh, password reset, address CRUD, and coupon endpoints | **RESOLVED** |
| **BUG-008** | **HIGH** | Database (`alembic`) | Migration files empty (`pass`); clean database startup failed to create schema | **RESOLVED** |
| **BUG-009** | **LOW** | Frontend (`responsive_viewports.test.tsx`) | Logo brand mark assertion text-case mismatch in responsive test suite | **RESOLVED** |
| **BUG-010** | **MEDIUM** | Frontend (`auth_wishlist.test.tsx`) | TypeScript compilation failure (`TS2741`) due to missing `onQuickView` prop on `ProductCard` | **RESOLVED** |

---

## 3. Detailed Root Cause Analysis & Fix Details

### BUG-001: Concurrency Overselling Race Condition
- **Root Cause**: The checkout service previously checked available stock in memory before updating the database. Under concurrent load, multiple threads passed the balance check simultaneously, resulting in negative inventory and overselling.
- **Affected File**: [order_service.py](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/backend/app/services/order_service.py)
- **Remediation**: Implemented an atomic conditional SQL update:
  ```python
  stmt = (
      update(ProductVariant)
      .where(
          ProductVariant.id == req_item.variantId,
          (ProductVariant.stock_quantity - ProductVariant.reserved_quantity) >= req_item.quantity,
      )
      .values(stock_quantity=ProductVariant.stock_quantity - req_item.quantity)
  )
  result = db.execute(stmt)
  if result.rowcount == 0:
      raise InsufficientInventoryException(req_item.title, req_item.quantity, ...)
  ```
- **Verification**: Verified with `backend/tests/test_concurrency_overselling.py`. 5 concurrent threads compete for 1 unit; exactly 1 succeeds (201), 4 fail (409), final stock is 0.

---

### BUG-002: Client Price Tampering
- **Root Cause**: `create_order` trusted the `unitPrice` field submitted by the client in the request payload.
- **Affected File**: [order_service.py](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/backend/app/services/order_service.py)
- **Remediation**: Authoritatively calculated unit prices on the server by looking up `variant.product.base_price + variant.price_adjustment` from the database.
- **Verification**: Verified with `backend/tests/test_orders.py::test_create_order_authoritative_price_enforcement`.

---

### BUG-003: BOLA / IDOR in Seller Management
- **Root Cause**: The seller inventory endpoint did not assert that the product being updated belonged to the authenticated seller's `workshop_id`.
- **Affected File**: [sellers.py](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/backend/app/api/v1/endpoints/sellers.py)
- **Remediation**: Added `_verify_seller_ownership(db, seller_id, product_id)` throwing HTTP 403 `PermissionDeniedException` if IDs do not match.
- **Verification**: Verified with `backend/tests/test_sellers_admin.py::test_update_product_inventory_bola_rejection`.

---

### BUG-004: Missing Admin RBAC Authorization
- **Root Cause**: Administrative endpoints were accessible to any authenticated user regardless of whether `role == "admin"`.
- **Affected File**: [admin.py](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/backend/app/api/v1/endpoints/admin.py)
- **Remediation**: Injected `Depends(get_current_admin)` across all route handlers in `admin.py`.
- **Verification**: Verified with `backend/tests/test_sellers_admin.py::test_admin_rbac_enforcement`.

---

### BUG-005: Order Number Collision Failure
- **Root Cause**: Naive generation of order numbers caused unique constraint failures when generating existing numbers.
- **Affected File**: [order_service.py](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/backend/app/services/order_service.py)
- **Remediation**: Added collision check loop:
  ```python
  while True:
      random_num = random.randint(10000, 99999)
      order_number = f"FV-2026-{random_num}"
      if not db.scalars(select(Order).where(Order.order_number == order_number)).first():
          break
  ```
- **Verification**: Verified with subsequent orders in `test_orders.py`.

---

### BUG-006: Order Cancellation 422 Unprocessable Entity
- **Root Cause**: The cancellation schema inherited from `OrderStatusUpdate` which required a `status` field, conflicting with the cancellation route's implicit status transition to `cancelled`.
- **Affected File**: [orders.py](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/backend/app/api/v1/endpoints/orders.py)
- **Remediation**: Created dedicated `OrderCancelRequest(BaseModel)` requiring only optional `cancellation_reason`.
- **Verification**: Verified with `backend/tests/test_orders.py::test_order_cancellation_replenishes_stock`.

---

### BUG-007: Missing Auth & Promotion Endpoints
- **Root Cause**: Key customer account features (profile edit, refresh token, password reset, address CRUD) and coupon validation were missing from the backend API.
- **Affected Files**:
  - [auth.py](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/backend/app/api/v1/endpoints/auth.py)
  - [promotions.py](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/backend/app/api/v1/endpoints/promotions.py)
  - [router.py](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/backend/app/api/v1/router.py)
- **Remediation**: Implemented full endpoint handlers and registered the promotion router under `/api/v1/promotions`.
- **Verification**: Verified with `test_auth.py` (9 tests) and `test_promotions.py` (5 tests).

---

### BUG-008: Database Migrations from Empty DB
- **Root Cause**: The initial Alembic migration file was empty (`pass`).
- **Affected File**: [backend/alembic/versions/955bcc8b954e_initial_full_schema.py](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/backend/alembic/versions/955bcc8b954e_initial_full_schema.py)
- **Remediation**: Generated comprehensive migration containing all 27 entity models, indexes, and foreign key relationships.
- **Verification**: Successfully executed `alembic upgrade head` from empty database followed by seed script.

---

### BUG-009: Responsive Viewport Brand Mark Mismatch
- **Root Cause**: Test searched for `"FurniView"` while `Header.tsx` renders uppercase `"FURNIVIEW"`.
- **Affected File**: [responsive_viewports.test.tsx](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/src/test/responsive_viewports.test.tsx)
- **Remediation**: Corrected assertion to `"FURNIVIEW"` and verified mobile hamburger aria-label.
- **Verification**: All 18 responsive viewport tests passed.

---

### BUG-010: TypeScript Compilation Failure on `onQuickView`
- **Root Cause**: `auth_wishlist.test.tsx` did not pass the required `onQuickView` prop to `ProductCard`.
- **Affected File**: [auth_wishlist.test.tsx](file:///c:/Users/md/OneDrive/Documents/Desktop/furniture/src/test/auth_wishlist.test.tsx)
- **Remediation**: Added `onQuickView={() => {}}` to test instances.
- **Verification**: `npm run build` completed with zero TypeScript errors.
