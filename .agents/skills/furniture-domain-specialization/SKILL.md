---
name: furniture-domain-specialization
description: >-
  Specialized furniture domain engineering: spatial dimensions, doorway clearances, Martindale rub counts,
  timber joinery specs, fabric swatches, freight logistics, and room curation standards for FurniView.
---

# Furniture Domain Specialization & Engineering Standards

## Overview
Unlike generic e-commerce items, luxury furniture pieces are bulky, high-investment, tactile, and spatially constrained assets. FurniView treats furniture with domain-specific rigor, ensuring spatial fit, material honesty, accurate tactile previews, and freight logistics transparency.

## Domain Standards

1. **Dimensional Integrity & Spatial Clearances**:
   - Every product model must store structured dimensions:
     - `overall`: `{ width_in, depth_in, height_in, weight_lbs }`
     - `seating_specifics` (for sofas/chairs): `{ seat_height_in, seat_depth_in, arm_height_in, back_height_in }`
     - `doorway_clearance`: Minimum doorway entry clearance in inches required to pass the package/frame.
     - `carton_dimensions`: Packaged dimensions to determine freight elevator and staircase viability.
   - Reference: [Furniture Specifications & Taxonomy Blueprint](./references/furniture-specifications-taxonomy.md)

2. **Material Durability & Tactile Specifications**:
   - Fabric specs must declare **Martindale Rub Count** (minimum 25,000 double rubs for heavy domestic / commercial grade upholstery).
   - Wood timber specifications must distinguish between solid kiln-dried hardwood (White Oak, American Walnut) and engineered structural veneers.
   - Stone materials must declare sealant type (honed Carrara, matte unfilled Travertine, polished Nero Marquina).
   - Reference: [Material Specifications, Durability & Swatch Standards](./references/material-durability-swatches.md)

3. **Freight Logistics & White-Glove Delivery Constraints**:
   - Furniture exceeding 70 lbs (32 kg) or 48" in any dimension cannot ship via parcel carriers (FedEx Ground, UPS).
   - Dedicated freight carrier dispatch with liftgate and appointment booking.
   - Tiered delivery: Curbside vs Room of Choice vs White-Glove with debris removal.
   - Reference: [Freight Logistics & White-Glove Runbook](./references/logistics-freight-white-glove.md)

4. **Curated Room Aesthetics & Collections**:
   - Furniture pieces belong to both Functional Categories (`Seating / Sofas`) and Curated Collections (`The Kyoto Minimalist Collection`, `The Nordic Bouclé Edit`).
   - Support "Shop the Look" coordinates pairing sofas with coffee tables, rugs, and ambient floor lamps.
   - Reference: [Interior Room Curation & Aesthetic Frameworks](./references/interior-room-curation.md)
