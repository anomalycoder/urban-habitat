from typing import Any, List
from fastapi import APIRouter
from backend.app.schemas.order import DeliveryOptionResponse

router = APIRouter()

DELIVERY_OPTIONS: List[DeliveryOptionResponse] = [
    DeliveryOptionResponse(
        id="curbside",
        title="Standard Freight Curbside",
        price=99.00,
        freeThreshold=1500.00,
        description="Liftgate drop-off at your street curb or driveway. Package remains in protective transit crate.",
        estimatedBusinessDays="5–8 Business Days",
    ),
    DeliveryOptionResponse(
        id="room_of_choice",
        title="Room of Choice Inside Placement",
        price=179.00,
        freeThreshold=2500.00,
        description="2-person freight team brings crated piece inside to your designated room (up to 2 stair flights).",
        estimatedBusinessDays="4–7 Business Days",
    ),
    DeliveryOptionResponse(
        id="white_glove",
        title="White-Glove Inside Placement & Assembly",
        price=249.00,
        freeThreshold=3500.00,
        description="Complete uncrating, room placement, hardware assembly, leveling, and all packaging debris removal.",
        estimatedBusinessDays="3–6 Business Days (Scheduled Window)",
    ),
]


@router.get("/options")
def get_delivery_options() -> List[DeliveryOptionResponse]:
    return DELIVERY_OPTIONS
