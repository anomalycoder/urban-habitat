# Lenis Smooth Scrolling & GSAP ScrollTrigger Integration

## Architecture
For luxury editorial presentation, native browser scroll jumps can break typographic harmony. Lenis provides buttery-smooth, lightweight inertial scrolling while synchronizing seamlessly with GSAP's ScrollTrigger.

## Installation & Setup
```bash
npm install lenis gsap
```

### React / Vite Provider Setup:
```tsx
import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Exponential ease-out
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    // Synchronize Lenis scroll with GSAP ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(lenis.raf);
    };
  }, []);

  return <>{children}</>;
}
```

### Pinned Storytelling Section (GSAP Example):
```tsx
useEffect(() => {
  const ctx = gsap.context(() => {
    ScrollTrigger.create({
      trigger: ".editorial-split-section",
      start: "top top",
      end: "+=1500",
      pin: ".sticky-text-column",
      scrub: 1,
    });
  });
  return () => ctx.revert();
}, []);
```
