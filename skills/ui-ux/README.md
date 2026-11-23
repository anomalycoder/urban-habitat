# UI/UX & Interaction Design Reference Library

## Associated Agent Skills
- `.agents/skills/uiux-design-principles/` (`uiux-design-principles`)
- `.agents/skills/uiux-animation-interactions/` (`uiux-animation-interactions`)
- `.agents/skills/uiux-component-systems/` (`uiux-component-systems`)

## Purpose & When to Use
Use when designing user interfaces, navigation flows, micro-interactions, component primitives (buttons, drawers, modals, accordions), and accessibility (WCAG 2.1 AA).

## Key Principles & Best Practices
1. **Nielsen-Norman Usability**: Immediate feedback (<100ms), visible system status, reversible actions.
2. **Accessible Interaction**: 4.5:1 text contrast, visible focus rings (`focus-visible:ring-stone-900`), keyboard traversable.
3. **60 FPS Motion**: Restrict Framer Motion animations to `transform` and `opacity` to prevent browser layout reflows. Respect `prefers-reduced-motion`.
4. **Cohesive Components**: Radix UI headless accessibility + Tailwind CSS tokens + shadcn/ui.

## References & Deep Dives
- [Nielsen Usability Heuristics](../../.agents/skills/uiux-design-principles/references/nielsen-heuristics.md)
- [Gestalt Principles & Visual Hierarchy](../../.agents/skills/uiux-design-principles/references/gestalt-visual-hierarchy.md)
- [Typography, Color & 8pt Spacing Grid](../../.agents/skills/uiux-design-principles/references/typography-color-spacing.md)
- [WCAG 2.1 AA Checklist](../../.agents/skills/uiux-design-principles/references/accessibility-wcag.md)
- [Framer Motion Animation Recipes](../../.agents/skills/uiux-animation-interactions/references/framer-motion-recipes.md)
- [Lenis Smooth Scroll & ScrollTrigger](../../.agents/skills/uiux-animation-interactions/references/lenis-scrolltrigger-integration.md)
- [Design Tokens & Tailwind Config](../../.agents/skills/uiux-component-systems/references/design-tokens-tailwind.md)
- [Component Compatibility Matrix](../../.agents/skills/uiux-component-systems/references/compatibility-matrix.md)
