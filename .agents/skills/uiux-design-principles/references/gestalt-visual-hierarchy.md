# Gestalt Principles & Visual Hierarchy

### 1. Law of Proximity
- Related controls must be tightly coupled: The swatch selector must sit directly adjacent to the active swatch name label (`Color: Oatmeal Bouclé`).
- Quantity selector, "Add to Cart" button, and stock availability badge form one primary action unit with `gap-3` or `gap-4`.
- Secondary actions ("Save to Wishlist", "Calculate Room Clearance") are spaced further apart with distinct visual styling.

### 2. Law of Similarity
- All primary buttons share identical weight, padding, border radius, and typography (`h-12 px-8 bg-charcoal text-paper font-medium tracking-wide uppercase text-xs`).
- Filter checkboxes across all catalog categories follow identical styling.
- Product cards across Collections, Related Items, and Search Results share an invariant aspect ratio (`aspect-[4/5]` or `aspect-[3/4]`).

### 3. Law of Continuity & Rhythm
- Visual line direction: Guide eye travel from Hero Title -> Hero Image -> Key Narrative Description -> Curated Collection Grid -> Product Detail.
- Horizontal product carousels must feature slight partial card peeking (e.g., showing 15% of the next card) to intuitively communicate swipeability.

### 4. Law of Closure
- Minimalist divider lines: Prefer subtle 1px dividers (`border-stone-200` / `#E6E1DA`) or spatial whitespace over harsh heavy black dividing lines.
- Clean image containers with subtle background fills (`bg-stone-100` / `#F7F5F0`) to establish frame boundaries without borders.

### 5. Scale & Focal Weight
- Ratio-driven typography scale:
  - Display Headline: `text-5xl` or `text-6xl` (serfi, light/medium weight, tracking-tight).
  - Section Header: `text-2xl` to `text-3xl` (serif or clean sans, tracking-tight).
  - Subhead / Label: `text-xs` (uppercase, tracking-widest, medium weight).
  - Body Text: `text-base` / `leading-relaxed` (`leading-7`).
  - Metadata / Fine Print: `text-xs` / `text-stone-500`.
- The product image is always the hero focal point, occupying 55-60% of desktop viewport width on PDP (Product Detail Page).
