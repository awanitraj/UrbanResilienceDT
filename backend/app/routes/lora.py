# backend/app/routes/lora.py
from fastapi import APIRouter
import random

router = APIRouter()

@router.get("/api/v1/lora/nodes")
async def get_lora_network():
    # Simulation: 5 nodes in Pimpri-Chinchwad area
    nodes = [
        {"id": "NODE_A1", "lat": 18.6298, "lng": 73.7997, "rssi": -45, "status": "ONLINE", "battery": 92},
        {"id": "NODE_B2", "lat": 18.6150, "lng": 73.7750, "rssi": -62, "status": "ONLINE", "battery": 85},
        {"id": "NODE_C3", "lat": 18.6350, "lng": 73.8100, "rssi": -88, "status": "WEAK", "battery": 42},
        {"id": "NODE_D4", "lat": 18.6000, "lng": 73.7800, "rssi": -55, "status": "ONLINE", "battery": 78},
        {"id": "NODE_E5", "lat": 18.6200, "lng": 73.8000, "rssi": -50, "status": "ONLINE", "battery": 95}
    ]
    return {"network": nodes, "mesh_efficiency": "98.5%"}