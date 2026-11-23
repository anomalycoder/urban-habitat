# Segmentation, Inpainting & Perspective Placement

## 1. Computer Vision Segmentation
- **Segment Anything (SAM)**: Generates precise binary masks separating existing floor surfaces, walls, and obstructing foreground items (e.g. coffee tables, plants).
- **Depth Estimation (Depth Anything / MiDaS)**: Extracts depth maps to calculate floor vanishing points and perspective tilt angle.

## 2. Inpainting & Perspective Alignment
- Scales the furniture model proportionally based on depth map distance from camera.
- Inpainting prompt syntax preserves room architecture:
  ```
  "luxury Scandinavian living room, warm afternoon sunlight, natural oak flooring, photorealistic interior design photography, high resolution 8k"
  ```
- Negative prompt:
  ```
  "distorted, blurry, unrealistic shadows, floating furniture, altered walls, modified architecture"
  ```
