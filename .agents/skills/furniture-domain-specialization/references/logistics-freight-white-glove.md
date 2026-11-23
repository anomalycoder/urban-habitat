# Freight Logistics & White-Glove Delivery Runbook

## 1. Freight Classification
Furniture requires Less-Than-Truckload (LTL) specialized freight logistics. Freight carriers (e.g. CEVA Logistics, FragilePAK, Metropolitan Warehouse):
- Provide liftgate trucks for residential destinations.
- Pre-call customers 24-48 hours ahead to schedule a 4-hour delivery appointment.

## 2. Delivery Tiers & Checkout Selection
```ts
export const DELIVERY_TIERS = {
  curbside: {
    id: "curbside",
    title: "Standard Freight Curbside",
    price: 99,
    description: "Liftgate drop-off at your curb or driveway. Package stays in original crate/carton.",
    freeThreshold: 1500,
  },
  room_of_choice: {
    id: "room_of_choice",
    title: "Room of Choice Inside Placement",
    price: 179,
    description: "2-person delivery team brings piece inside to your designated room (up to 2 flights of stairs).",
    freeThreshold: 2500,
  },
  white_glove: {
    id: "white_glove",
    title: "White-Glove Inside Placement & Assembly",
    price: 249,
    description: "Complete uncrating, room placement, full bolt/leg assembly, and total packaging removal.",
    freeThreshold: 3500,
  },
} as const;
```

## 3. Stair & Access Surveys
During checkout, if the customer selects Room of Choice or White Glove, require confirmation:
- Is there a freight elevator available?
- Are there stairs exceeding 2 flights? (Triggers extra crew dispatch surcharge).
- Will the crated piece clear all turns and doorways based on the dimensional survey?
