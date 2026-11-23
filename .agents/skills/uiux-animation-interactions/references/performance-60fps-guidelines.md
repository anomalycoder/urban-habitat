# 60 FPS Performance & Reduced Motion Guidelines

## 1. The Compositor Golden Rule
Only animate properties that the browser GPU can process without triggering document reflow or repaint:
- **SAFE TO ANIMATE**: `transform: translate3d(), scale(), rotate()` and `opacity`.
- **DANGEROUS (JANK HAZARD)**: `width`, `height`, `top`, `left`, `bottom`, `right`, `margin`, `padding`, `border-width`, `box-shadow`.

## 2. Hardware Acceleration via CSS
When animating continuous transforms, hint the compositor:
```css
.hardware-accelerated {
  will-change: transform, opacity;
  transform: translateZ(0);
  backface-visibility: hidden;
}
```
*Note: Apply `will-change` only to elements actively animating to avoid excessive GPU memory allocation.*

## 3. Mandatory Accessibility: `prefers-reduced-motion`
Users who experience vestibular motion disorders must be provided a stationary experience:

```tsx
import { useReducedMotion } from "framer-motion";

export function AccessibleCard({ children }: { children: React.ReactNode }) {
  const shouldReduceMotion = useReducedMotion();

  const animationProps = shouldReduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
    : {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6 },
      };

  return <motion.div {...animationProps}>{children}</motion.div>;
}
```

In Tailwind:
```html
<div className="transition-all duration-500 motion-reduce:transition-none motion-reduce:transform-none">
  ...
</div>
```
