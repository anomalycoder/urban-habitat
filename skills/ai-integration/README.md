# AI Integration (Room Preview) Reference Library

## Associated Agent Skill
- Location: `.agents/skills/ai-room-preview-architecture/`
- Skill Name: `ai-room-preview-architecture`

## Purpose & When to Use
Use when architecting future AI capabilities: AI Room Preview, computer vision segmentation, perspective placement, and background inpainting.

## Strict Architectural Isolation
- **Non-Blocking Rule**: This capability belongs to future phases. It must NEVER slow down or block core e-commerce features (catalog, cart, checkout, payments, shipping).
- Operates asynchronously through decoupled worker queues (Redis / Celery) and presigned object storage.

## References & Deep Dives
- [Decoupled Async AI Pipeline Architecture](../../.agents/skills/ai-room-preview-architecture/references/decoupled-ai-pipeline.md)
- [Segmentation, Inpainting & Perspective Placement](../../.agents/skills/ai-room-preview-architecture/references/segmentation-inpainting-spec.md)
- [Extensible Schema & API Contracts for AI](../../.agents/skills/ai-room-preview-architecture/references/extensible-data-contracts.md)
