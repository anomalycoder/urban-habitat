---
name: uiux-component-systems
description: >-
  Evaluation, compatibility matrix, design tokens, and unified component architecture combining
  Tailwind CSS, Radix UI headless primitives, shadcn/ui, Lucide Icons, and selective Motion Primitives.
---

# Unified Component System & Library Compatibility

## Architectural Selection & Strategy
Rather than blindly bundling disparate UI component libraries, FurniView adopts a single, cohesive, headless-first architectural stack:

```
[ FurniView Editorial Theme & Design Tokens ]
                     |
[ shadcn/ui (Tailwind CSS + Class Variance Authority) ]
                     |
[ Radix UI Headless Primitives (WAI-ARIA, Keyboard, Focus Trap) ]
                     |
[ Motion Primitives & Framer Motion (Curated Micro-Interactions) ]
                     |
[ Lucide Icons (Unified 1.5px / 1.75px Architectural Stroke) ]
```

## Evaluated Component Libraries & Decision Matrix

1. **Radix UI Primitives** -> **CORE ADOPTED**:
   - Provides fully accessible headless dialogs, dropdowns, popovers, accordions, tooltips, and tabs.
   - Zero hardcoded styling; 100% styled via Tailwind CSS.

2. **shadcn/ui** -> **CORE ADOPTED**:
   - Copy-paste component model gives full ownership of source code in `src/components/ui/`.
   - Customized with FurniView's warm stone palette, refined border radiuses (`rounded-sm`/`rounded-none`), and serif typography.

3. **Lucide Icons** -> **CORE ADOPTED**:
   - Uniform icon geometry with customizable `strokeWidth={1.5}` to match editorial aesthetics.

4. **Motion Primitives / Magic UI** -> **SELECTIVELY ADOPTED**:
   - Allowed: Smooth marquee for partner logos/press, text reveals, image magnifier lens.
   - Disallowed: Neon grids, matrix rain, cyberpunk particles, excessive wobble effects.

5. **Aceternity UI** -> **EVALUATED & FILTERED**:
   - Filtered out of core UI: Aceternity components often rely on heavy canvas WebGL scripts, deep gradient glow filters, and dark-mode neon aesthetics that conflict with FurniView's warm, tactile, high-end furniture identity.

## References
- [Design Tokens & Tailwind Configuration](./references/design-tokens-tailwind.md)
- [Component Architecture & Radix/shadcn Integration](./references/component-architecture-radix-shadcn.md)
- [Component Library Compatibility & Governance Matrix](./references/compatibility-matrix.md)
