from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
from services.route_service import optimize_evacuation_route

router = APIRouter()

# 1. Schema update kiya taaki coordinates accept kare
class RouteRequest(BaseModel):
    start_lat: float
    start_lng: float
    end_lat: float
    end_lng: float
    blocked_zones_coords: List[List[float]] # Example format: [[18.63, 73.80], [18.64, 73.81]]

@router.post("/optimize")
def get_optimal_route(req: RouteRequest):
    # 2. Logic call mein naye parameters pass kiye
    return optimize_evacuation_route(
        req.start_lat, 
        req.start_lng, 
        req.end_lat, 
        req.end_lng, 
        req.blocked_zones_coords
    )