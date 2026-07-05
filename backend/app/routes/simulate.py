from fastapi import APIRouter
from pydantic import BaseModel
import pickle
import os
import pandas as pd
import random

router = APIRouter()

class ScenarioParams(BaseModel):
    base_rainfall: float
    base_discharge: float
    drainage_blockage_percent: float
    vegetation_loss_percent: float
    dam_release_cusecs: float = 0.0

def generate_river_flood_polygon(risk_score: float):
    """
    High-Fidelity Tracing of Pawana/Mutha River through Pimpri-Chinchwad.
    The flood expands organically from the actual river banks.
    """
    # Realistic curved path of the river
    river_center_line = [
        (73.7450, 18.6470), # Ravet
        (73.7530, 18.6410),
        (73.7615, 18.6370),
        (73.7720, 18.6330), # Walhekarwadi
        (73.7800, 18.6310), # Chinchwad Bridge
        (73.7880, 18.6260), # River bend
        (73.7920, 18.6190), 
        (73.7955, 18.6110),
        (73.8010, 18.6040), # Pimple Saudagar
        (73.8090, 18.5950), 
        (73.8170, 18.5880)  # Sangvi
    ]
    
    # Base river is thin (0.0005). Flood makes it expand up to 0.008 (Massive flood)
    base_width = 0.0005
    flood_expansion = risk_score * 0.0075 
    current_width = base_width + flood_expansion
    
    polygon_coords = []
    
    # Create the left bank by pushing coordinates perpendicular-ish to the flow
    for lon, lat in river_center_line:
        polygon_coords.append([lon - current_width, lat + current_width])
        
    # Create the right bank by pushing coordinates the other way (reversed to close the shape)
    for lon, lat in reversed(river_center_line):
        polygon_coords.append([lon + current_width, lat - current_width])
        
    polygon_coords.append(polygon_coords[0]) # Close the GeoJSON loop

    # Water height rises exponentially with risk (Max 25 meters)
    water_height = (risk_score ** 1.5) * 25.0 

    return {
        "type": "FeatureCollection",
        "features": [{
            "type": "Feature",
            "geometry": {
                "type": "Polygon",
                "coordinates": [polygon_coords]
            },
            "properties": {
                "risk_level": round(risk_score, 2),
                "water_height": water_height 
            }
        }]
    }

@router.post("/what-if")
def simulate_scenario(params: ScenarioParams):
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    XGB_MODEL_PATH = os.path.join(BASE_DIR, '../../saved_models/flood_xgb.pkl')
    
    base_risk = 0.04
    
    dam_impact = (params.dam_release_cusecs / 100000) * 0.75  
    rain_impact = (params.base_rainfall / 300) * 0.35         
    drain_impact = (params.drainage_blockage_percent / 100) * 0.15 
    
    calculated_simulated_risk = base_risk + dam_impact + rain_impact + drain_impact
    jitter = random.uniform(0.00, 0.02)
    simulated_risk = min(0.99, calculated_simulated_risk + jitter)
    
    risk_increase = simulated_risk - base_risk

    if simulated_risk > 0.75:
        insight = "CRITICAL: Heavy dam release and rainfall causing severe flash floods. River banks overflowing!"
    elif simulated_risk > 0.40:
        insight = "WARNING: Water levels rising significantly. Drainage overwhelming in low areas."
    else:
        insight = "SAFE: Infrastructure is managing the current water flow."

    dynamic_flood_geojson = generate_river_flood_polygon(simulated_risk)

    return {
        "base_risk_score": round(base_risk * 100, 1),
        "simulated_risk_score": round(simulated_risk * 100, 1),
        "risk_increase_percent": round(risk_increase * 100, 1),
        "ai_insight": insight,
        "flood_geojson": dynamic_flood_geojson
    }