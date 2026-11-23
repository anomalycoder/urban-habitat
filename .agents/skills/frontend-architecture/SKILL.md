---
name: frontend-architecture
description: >-
  Frontend engineering standards for FurniView: React, TypeScript, Vite/Next.js architecture,
  component-driven patterns, TanStack Query, Zustand, React Hook Form, Zod, and Web Vitals optimization.
---

# Frontend Engineering Architecture & Standards

## Overview
FurniView requires a scalable, maintainable frontend architecture designed to prevent monolith component decay. Every UI element is modularized into composable units, with clear boundaries between presentational views, domain hooks, server state (TanStack Query), and client UI state (Zustand).

## Architectural Guidelines

1. **Project Framework & Directory Layout**:
   - Modern Vite + React 18/19 with TypeScript strict mode enabled (`strict: true`, `noImplicitAny: true`).
   - Feature-first folder structure:
     ```text
     src/
     ├── assets/             # Static graphics, SVGs
     ├── components/
     │   ├── ui/             # Headless & shadcn atomic components (Button, Input, Dialog)
     │   ├── layout/         # Header, Footer, MegaMenu, MobileNav
     │   └── shared/         # ImageZoom, StarRating, SwatchPicker
     ├── features/           # Domain-isolated vertical slices
     │   ├── catalog/        # ProductGrid, FilterSidebar, SortDropdown, useCatalog()
     │   ├── product/        # ProductGallery, DimensionViewer, SwatchSelector, useProduct()
     │   ├── cart/           # CartDrawer, CartLineItem, FreeShippingBar, useCart()
     │   ├── checkout/       # AddressForm, ShippingMethodPicker, StripePayment, useCheckout()
     │   └── account/        # OrderHistory, WishlistGrid, ProfileForm
     ├── hooks/              # Global custom utility hooks (useDebounce, useMediaQuery)
     ├── lib/                # API client (Axios/Fetch), utils (`cn()`), queryClient
     ├── stores/             # Zustand stores (cartStore, uiStore)
     ├── types/              # Domain TypeScript interfaces & Zod schemas
     └── routes/             # Route configurations or React Router definitions
     ```
   - Reference: [Vite React TypeScript Architecture & Config](./references/vite-react-ts-setup.md)

2. **Server vs. Client State Separation**:
   - **Server State (TanStack Query v5)**: For all API-driven data (products, categories, reviews, user orders). Enforce query keys factory, stale-while-revalidate caching, and optimistic updates.
   - **Client State (Zustand)**: For ephemeral UI interactions (isCartOpen, activeFilterSheet, guestCartId). Persisted to `localStorage` via Zustand middleware.
   - Reference: [State Management with TanStack Query & Zustand](./references/state-management-query-zustand.md)

3. **Forms & Schema Validation**:
   - Pair React Hook Form with Zod resolvers for all forms (checkout, contact, address, review submission).
   - Real-time field validation with accessible error messages linked via `aria-describedby`.
   - Reference: [Forms, Validation & Zod Schemas](./references/forms-validation-zod.md)

4. **Performance & Core Web Vitals**:
   - **LCP (< 2.5s)**: Preload PDP hero image, serve responsive AVIF/WebP with srcset, avoid layout shifts with explicit aspect ratio containers (`aspect-[4/3]`, `aspect-[16/9]`).
   - **CLS (< 0.1)**: Skeleton loaders matching exact final component dimensions.
   - **INP (< 200ms)**: Lazy load below-the-fold components (Reviews, Room Preview, FAQ) via `React.lazy()` and `Suspense`.
   - Reference: [Web Vitals & Performance Optimization](./references/performance-web-vitals.md)

5. **Resilience & Error Boundaries**:
   - Wrap feature modules in granular Error Boundaries so a failure in recommendations or customer reviews does not crash the entire product page.
   - Reference: [Error Boundaries & Resilient UX](./references/error-boundaries-resilience.md)
