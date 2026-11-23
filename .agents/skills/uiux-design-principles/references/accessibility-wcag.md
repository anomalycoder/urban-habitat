# Accessibility & WCAG 2.1 AA Compliance Checklist

### 1. Contrast Ratios
- **Body & Normal Text**: Minimum 4.5:1 ratio against background. (`#1C1917` against `#FDFBF7` yields 14.8:1, well above threshold).
- **Large Text (18pt+ or 14pt bold+)**: Minimum 3:1 ratio.
- **UI Components & Graphical Objects**: Minimum 3:1 ratio for borders on form inputs, active selection outlines, and standalone interactive icons.

### 2. Keyboard Navigation & Focus Management
- Interactive elements (`<button>`, `<a>`, `<input>`, `<select>`, `<details>`) must be navigable sequentially using `Tab` and `Shift+Tab`.
- No interactive element may lack visible focus indicators. Standard focus ring:
  ```css
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2
  ```
- Modals, drawers, and quick-view dialogs must trap focus when open and return focus to triggering element upon closing.
- Support standard `Esc` key behavior for dismissing popovers, overlays, and mobile navigation menus.

### 3. Screen Reader Semantics & ARIA
- Use semantic HTML tags: `<main>`, `<nav>`, `<aside>`, `<header>`, `<footer>`, `<section>`, `<article>`.
- Color swatch selector buttons must have descriptive `aria-label`: `aria-label="Select Oatmeal Bouclé Fabric"`.
- Expandable accordions (dimensions, care instructions, shipping) must pair `aria-expanded="true|false"` with `aria-controls="panel-id"`.
- Live regions: Dynamic shopping cart line count and price recalculations must use `aria-live="polite"` to announce updates to assistive tech users without disrupting navigation.

### 4. Non-Text Content & Image Alt Rules
- Every product image must have substantive alt text describing subject, material, and perspective:
  - *Good*: `alt="Nordic 3-seater sofa in textured oatmeal bouclé with tapered white oak legs, angled three-quarter view"`
  - *Bad*: `alt="sofa"`, `alt="product image"`, or `alt="IMG_4920.jpg"`
- Purely decorative images (lifestyle background textures) must carry `alt=""` and `aria-hidden="true"`.

### 5. Touch Targets & Form Usability
- Minimum touch target size on mobile: `44px x 44px` for all tappable links, icon buttons, and swatch selectors.
- Every form `<input>` must be explicitly paired with `<label htmlFor="...">`. Never use only `placeholder` as label.
