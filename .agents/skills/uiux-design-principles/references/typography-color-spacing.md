# Typography, Color & 8pt Spacing System

## 1. Typography System

FurniView blends timeless editorial serif craft with high-legibility modern sans-serif:

| Role | Font Family | Weight | Size / Line-height | Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display** | Serif (`Playfair Display` / `Cormorant`) | Regular (400) / Medium (500) | `text-5xl` to `text-7xl` (`48px`-`72px`) / `leading-[1.1]` | `-0.02em` | Homepage hero, editorial collection headers |
| **Section Title** | Serif | Regular (400) | `text-3xl` to `text-4xl` (`30px`-`36px`) / `leading-[1.2]` | `-0.015em` | Category titles, story headlines |
| **Product Name** | Sans or Serif | Medium (500) | `text-xl` to `text-2xl` (`20px`-`24px`) / `leading-snug` | Normal | Product cards, PDP header |
| **Eyebrow / Overline** | Sans (`Inter` / `Plus Jakarta`) | SemiBold (600) | `text-xs` (`12px`) / `leading-none` | `+0.12em` (Uppercase) | Category labels, badge tags, collection markers |
| **Body Primary** | Sans | Regular (400) | `text-base` (`16px`) / `leading-[1.6]` | Normal | Descriptions, specifications, reviews |
| **Specs & UI Data** | Sans | Medium (500) / Regular (400) | `text-sm` (`14px`) / `leading-normal` | Normal | Dimension tables, pricing, form labels |
| **Microcopy** | Sans | Regular (400) | `text-xs` (`12px`) / `leading-normal` | `+0.02em` | Shipping disclosures, disclaimers, timestamps |

## 2. Refined Editorial Color Palette

| Token | Hex | Tailwind Class | Semantic Purpose |
| :--- | :--- | :--- | :--- |
| **Canvas Light** | `#FDFBF7` | `bg-alabaster` | Main background, warm organic off-white |
| **Surface Tint** | `#F5F2EB` | `bg-parchment` | Secondary card surface, swatch containers, table alternating rows |
| **Surface Subtle** | `#EBE6DD` | `bg-sand` | Dividers, subtle hover states, input borders |
| **Text Primary** | `#1C1917` | `text-stone-900` / `text-charcoal` | Primary headlines, titles, active UI text |
| **Text Secondary** | `#57534E` | `text-stone-600` | Body copy, secondary descriptions |
| **Text Muted** | `#78716C` | `text-stone-500` | Inactive labels, breadcrumbs, placeholder text |
| **Accent Bronze** | `#8C7A6B` | `text-bronze` | Warm architectural accent, active tabs, subtle highlights |
| **Accent Olive** | `#4A584A` | `text-sage` | Nature-inspired secondary accent for botanical/wood lines |
| **Success Muted** | `#2D5A3C` | `text-emerald-800` | In-stock notification, order confirmed badge |
| **Warning Ochre** | `#B45309` | `text-amber-700` | "Only 2 left in stock" indicator |
| **Error Brick** | `#991B1B` | `text-rose-800` | Validation errors, payment failure notifications |

## 3. The 8pt Spatial Grid System

All margins, paddings, gap dimensions, and component heights adhere strictly to increments of 4px and 8px:

- **2xs (4px)**: `gap-1`, `p-1` — internal swatch borders, badge padding.
- **xs (8px)**: `gap-2`, `p-2` — icon-to-label spacing, tight button inner gaps.
- **sm (16px)**: `gap-4`, `p-4` — card padding on mobile, form field vertical gaps.
- **md (24px)**: `gap-6`, `p-6` — standard desktop card padding, filter item spacing.
- **lg (32px)**: `gap-8`, `p-8` — container spacing between related modules.
- **xl (48px)**: `py-12` — section padding on mobile screens.
- **2xl (64px)**: `py-16` — section padding on tablet screens.
- **3xl (96px - 128px)**: `py-24` to `py-32` — hero and editorial feature section vertical breathing room.
