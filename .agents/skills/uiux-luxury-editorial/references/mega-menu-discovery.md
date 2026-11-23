# Navigation & Mega-Menu Discovery Architecture

## 1. Top Bar & Header Structure
- **Utility Bar**: Worldwide white-glove shipping notice, showroom locator, trade portal link, currency/locale selector.
- **Main Nav Bar**:
  - Left: Primary taxonomy links (`Living`, `Dining`, `Bedroom`, `Lighting`, `Collections`, `Editorial Stories`).
  - Center: Minimalist editorial Brand Logo ("FURNIVIEW" in tracked serif/geometric sans).
  - Right: Quick Search input, Wishlist icon with badge counter, Cart drawer trigger with live item count.

## 2. Mega-Menu Dropdown Architecture
When hovering over or focusing on a category (e.g. `Living`), the mega-menu expands with architectural symmetry:

```
+---------------------------------------------------------------------------------------+
| BY CATEGORY            | BY COLLECTION          | INSPIRATION & TRADE | FEATURED STORY|
| - Sofas & Sectionals   | - The Nordic Edit      | - Shop the Room     | [ High-Res    |
| - Accent Chairs        | - Kyoto Minimalist     | - Design Concierge  |   Vignette    |
| - Coffee & Side Tables | - Monolith Stone       | - Fabric Swatches   |   Image ]     |
| - Media Consoles       | - Organic Teak Series  | - Trade Program     | "The 2026     |
| - Credenzas & Storage  | - The Reclaimed Vault  | - Clearance Guide   | Lounge Edit"  |
+---------------------------------------------------------------------------------------+
```

## 3. Mobile Navigation Sheet
- Smooth slide-out drawer from left on hamburger toggle.
- Drill-down multi-level accordion (`Living` -> `Sofas` -> `View All Sofas`).
- Quick-access utility buttons (Find Showroom, Order Swatches, Contact Concierge) pinned to bottom.
