# Core Web Vitals & Frontend Performance Optimization

## 1. Largest Contentful Paint (LCP < 2.5s)
Furniture PDPs have large image assets that risk delaying LCP.
- **Priority Fetching**: Hero image must include `fetchPriority="high"` and `loading="eager"`.
- **Responsive Srcset**: Serve sized variants (`w=640`, `w=1080`, `w=1920`) in modern formats (`image/avif`, `image/webp`).
- **Preload Header**: In SSR / index.html, inject link rel="preload" for above-the-fold hero imagery.

```html
<link rel="preload" as="image" href="/images/hero-lounge.webp" type="image/webp" fetchpriority="high">
```

## 2. Cumulative Layout Shift (CLS < 0.1)
- Never insert dynamic content above existing content without reserved space.
- Always declare explicit aspect ratio container classes on product card image wrappers:
  ```html
  <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100">
    <img src="..." alt="..." className="w-full h-full object-cover" />
  </div>
  ```
- Skeleton loaders must precisely match the height and line count of the target data card.

## 3. Interaction to Next Paint (INP < 200ms)
- Defer non-critical bundles: Code-split routes and heavy auxiliary widgets (e.g., 3D Room Viewer, Heavy Charting, Reviews):
  ```tsx
  import { lazy, Suspense } from "react";
  const HeavyRoomViewer = lazy(() => import("@/features/room-preview/RoomViewer"));
  ```
- Debounce real-time search inputs (300ms) to prevent unneeded re-renders on every keystroke.
