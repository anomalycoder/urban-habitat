# Component Library Compatibility & Governance Matrix

| Library | Status | Intended Usage | Restrictions & Governance |
| :--- | :--- | :--- | :--- |
| **Tailwind CSS (v3 / v4)** | **Core Engine** | 100% of styling, responsive layouts, spacing, flexbox, CSS grid | Never write inline `style={{ ... }}` unless binding dynamic server values (e.g., coordinates, exact hex swatch colors). |
| **Radix UI Primitives** | **Core Foundation** | Headless accessible primitives: Dialog, DropdownMenu, Accordion, Tooltip, Popover, Select, Tabs, Slider | Always retain built-in keyboard navigation (`Enter`, `Space`, arrow keys) and ARIA attributes. |
| **shadcn/ui** | **Component System** | High-level reusable components located in `src/components/ui/` | Maintain FurniView's warm stone color tokens and refined `rounded-sm` border radiuses. Do not override with generic default styles. |
| **Lucide React** | **Iconography** | Universal interface icons | Enforce `strokeWidth={1.5}` across all icons to maintain crisp, architectural line weight. |
| **Framer Motion** | **Motion Engine** | Micro-interactions, layout transitions, sheet drawers, swatches | Keep animations restricted to `opacity` and `transform` properties. |
| **Motion Primitives / Magic UI** | **Selective** | Curated text reveal effects, smooth marquee carousels for partner press | Disallow neon lasers, floating 3D particle dust, or high-CPU canvas shaders. |
| **Aceternity UI** | **Filtered Out** | None in core application | Incompatible visual language: Aceternity focuses on neon cyber-SaaS gradients, which clashes with tactile organic furniture design. |
