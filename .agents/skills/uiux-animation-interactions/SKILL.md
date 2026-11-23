---
name: uiux-animation-interactions
description: >-
  Orchestrating micro-interactions, Framer Motion, GSAP ScrollTrigger, Lenis smooth scrolling,
  image reveal effects, and 60fps GPU-accelerated motion standards for FurniView.
---

# Animation & Interaction Design System

## Overview
Motion in FurniView is quiet, elegant, and physical. Animation must never feel like an amusement park ride or gratuitous distraction; instead, it reinforces spatial continuity, material presence, and tactile craftsmanship.

## Core Motion Principles

1. **Physicality & Ease**:
   - Natural cubic-bezier curves mimicking physical inertia: `cubic-bezier(0.16, 1, 0.3, 1)` (custom ease-out) or spring physics (`stiffness: 260, damping: 20`).
   - No linear mechanical motion.
   - Reference: [Framer Motion Recipes & Animation Primitives](./references/framer-motion-recipes.md)

2. **Smooth Inertial Scrolling (Lenis + ScrollTrigger)**:
   - Synchronize smooth scrolling with scroll-linked reveal moments (parallax image lifts, pinned storytelling blocks).
   - Reference: [Lenis & GSAP ScrollTrigger Integration](./references/lenis-scrolltrigger-integration.md)

3. **Restraint & Performance (60 FPS Mandate)**:
   - Animate ONLY compositor properties: `transform` (translate, scale, rotate) and `opacity`.
   - Never animate layout properties: `width`, `height`, `margin`, `top`, `left`, `padding` (prevents browser reflow/layout thrashing).
   - Always honor `prefers-reduced-motion` media queries for accessibility.
   - Reference: [60 FPS Performance & Reduced Motion Guidelines](./references/performance-60fps-guidelines.md)

4. **Signature Interactions**:
   - **Curtain / Image Reveal**: Images slide up smoothly while slightly scaling down from 1.08 to 1.0 as they enter viewport.
   - **Cart Drawer Slide & Fade**: 350ms ease-out right-to-left slide paired with backdrop blur fade.
   - **Swatch Crossfade**: When switching fabric swatches, crossfade PDP hero image smoothly without layout jump.
   - **Magnetic Button Hover**: Subtle 4px cursor magnetism on primary editorial CTAs.
