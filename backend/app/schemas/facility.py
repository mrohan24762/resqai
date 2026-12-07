from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class FacilityResponse(BaseModel):
    id: int
    name: str
    category: str
    address: Optional[str] = None
    latitude: float
    longitude: float
    source: str
    distance_km: Optional[float] = None

    class Config:
        from_attributes = True

class FacilityCreate(BaseModel):
    name: str
    category: str
    address: Optional[str] = None
    latitude: float
    longitude: float
    source: Optional[str] = "Local Verified"
