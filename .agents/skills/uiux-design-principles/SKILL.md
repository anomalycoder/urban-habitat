---
name: uiux-design-principles
description: >-
  Core UI/UX design heuristics, visual hierarchy, typography, color theory, 8pt spacing grids,
  WCAG 2.1 AA accessibility standards, and conversion-focused e-commerce usability principles for FurniView.
---

# UI/UX Design Principles & Heuristics

## Overview
This skill governs the foundational visual and interaction design rules for FurniView. Every interface, modal, product display, and checkout step must comply with human-computer interaction (HCI) standards, Nielsen-Norman heuristics, Gestalt psychology, and WCAG 2.1 AA accessibility.

## Core Rules & Architecture

1. **Nielsen-Norman Usability Heuristics**:
   - Provide immediate visual feedback for all state transitions (<100ms response).
   - Match system status with physical world expectations (e.g. cart badge increments, order status progression).
   - Support user control with reversible actions, dismissible drawers, and clear error recovery.
   - Maintain strict consistency across all layout grids, typography, and controls.
   - Reference: [Nielsen Usability Heuristics](./references/nielsen-heuristics.md)

2. **Visual Hierarchy & Gestalt Principles**:
   - Apply Proximity, Similarity, Continuity, and Closure to establish logical visual clusters.
   - Group related product attributes (dimensions, swatches, materials) into discrete spatial containers without heavy borders.
   - Reference: [Gestalt & Visual Hierarchy](./references/gestalt-visual-hierarchy.md)

3. **Typography & Color Hierarchy**:
   - Base typography system: Editorial serif for headings (`Playfair Display`, `Cormorant Garamond`, or `Newsreader`) paired with high-legibility geometric sans-serif for UI copy, specifications, and data tables (`Inter`, `Plus Jakarta Sans`, or `Geist`).
   - Color palette: Warm editorial neutrals (warm alabaster `#FDFBF7`, soft parchment `#F7F4EE`, warm taupe `#E6E1DA`, deep espresso/charcoal `#181716`, muted bronze/sage accents `#8C7A6B` / `#5A665A`). Never use pure `#000000` or raw electric primaries.
   - Reference: [Typography, Color & Spacing Guide](./references/typography-color-spacing.md)

4. **Accessibility (WCAG 2.1 AA Compliance)**:
   - Minimum 4.5:1 contrast ratio for normal text, 3:1 for large display headers and essential icons.
   - Full keyboard navigation: every interactive element must have a visible focus ring (`ring-2 ring-primary ring-offset-2`).
   - Screen-reader tags: `aria-label`, `aria-expanded`, `aria-live` for dynamic cart updates.
   - Reference: [Accessibility & WCAG Checklist](./references/accessibility-wcag.md)

5. **Conversion-Driven E-Commerce UX**:
   - Frictionless discovery: persistent sticky navigation, quick-view sheets, instant search with rich auto-complete.
   - High-trust checkout: progressive disclosure form steps, inline field validation, transparent freight and shipping calculation before final commitment.
   - Reference: [E-Commerce Conversion Heuristics](./references/ecommerce-ux-conversion.md)

## Common Mistakes to Avoid
- **Generic AI Template Traps**: Do not use neon gradients, excessive glassmorphism (`backdrop-blur` layered over low contrast text), or rounded pills (`rounded-3xl` everywhere). Luxury furniture requires refined, grounded, architectural geometry (`rounded-sm` or `rounded-md`, crisp lines).
- **Invisible Focus States**: Never write `outline-none` without an explicit accessible replacement focus state.
- **Ambiguous CTAs**: Buttons must clearly state action (`Add to Cart — $1,250`, `Proceed to Delivery Options`, not ambiguous `Continue`).
