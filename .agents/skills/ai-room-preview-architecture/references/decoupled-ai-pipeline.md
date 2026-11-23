# Decoupled Async AI Pipeline Architecture

## 1. Storage & Job Dispatch
```python
from pydantic import BaseModel
import uuid
from typing import Optional

class RoomPreviewJobRequest(BaseModel):
    product_variant_id: uuid.UUID
    room_image_url: str
    target_placement_coordinates: Optional[dict] = None # {x: 0.5, y: 0.7, scale: 1.0}

class RoomPreviewJobResponse(BaseModel):
    job_id: uuid.UUID
    status: str # "queued", "processing", "completed", "failed"
    result_image_url: Optional[str] = None
    estimated_seconds: int = 12
```

## 2. Worker Execution Flow
- Worker polls or receives message from Redis queue `queue:room_preview`.
- Downloads source room photo and isolated transparent PNG silhouette of the target furniture piece.
- Invokes image-to-image inpainting model with strict background-preservation masks.
- Uploads final photorealistic composite to Cloudflare R2 / S3.
- Writes result to PostgreSQL `room_preview_jobs` table.
