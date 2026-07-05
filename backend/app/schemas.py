from pydantic import BaseModel
from typing import List

# --- Incoming Request Schemas ---

class SensorData(BaseModel):
    rainfall_mm: float
    temperature_c: float
    humidity_percent: float
    river_water_level_m: float

# UPDATED: Matches the coordinate-based payload from Frontend
class RouteRequest(BaseModel):
    start_lat: float
    start_lng: float
    end_lat: float
    end_lng: float
    blocked_zones_coords: List[List[float]] # Expecting [[lat, lng], [lat, lng]]

# NEW: Shelter Schemas for CRUD Operations
class ShelterCreate(BaseModel):
    id: str
    location: str
    capacity: int
    occupied: int
    status: str
    latitude: float
    longitude: float

# --- Outgoing Response Schemas ---

class RouteResponse(BaseModel):
    status: str
    path: List[dict] # Returns list of {"lat": float, "lng": float}
    estimated_distance_km: float = 0.0
    eta_mins: float = 0.0
    message: str = ""

class RiskPredictionResponse(BaseModel):
    risk_level: str
    risk_score: float
    confidence: float

# NEW: Response schema for SQLAlchemy to JSON conversion
class ShelterResponse(ShelterCreate):
    class Config:
        # Pydantic v1 mein orm_mode = True hota tha, v2 mein from_attributes hai
        from_attributes = True