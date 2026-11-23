# Frontend Engineering Reference Library

## Associated Agent Skill
- Location: `.agents/skills/frontend-architecture/`
- Skill Name: `frontend-architecture`

## Purpose & When to Use
Use when implementing client-side applications, React components, state management, forms, API integration, and performance optimization.

## Key Principles & Best Practices
1. **Separation of State**: Server state managed via TanStack Query v5; ephemeral client state managed via Zustand.
2. **Form Validation**: Strict schema enforcement using React Hook Form and Zod.
3. **Core Web Vitals**:
   - LCP < 2.5s via responsive AVIF/WebP srcset and eager hero image loading.
   - CLS < 0.1 using aspect ratio containers.
   - INP < 200ms using lazy loading for heavy below-the-fold modules.

## References & Deep Dives
- [Vite React TypeScript Architecture & Config](../../.agents/skills/frontend-architecture/references/vite-react-ts-setup.md)
- [TanStack Query & Zustand State Management](../../.agents/skills/frontend-architecture/references/state-management-query-zustand.md)
- [React Hook Form & Zod Schemas](../../.agents/skills/frontend-architecture/references/forms-validation-zod.md)
- [Web Vitals Performance Optimization](../../.agents/skills/frontend-architecture/references/performance-web-vitals.md)
- [Error Boundaries & Resilient UX](../../.agents/skills/frontend-architecture/references/error-boundaries-resilience.md)
