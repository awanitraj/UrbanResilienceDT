from fastapi import APIRouter
from pydantic import BaseModel
import pandas as pd
import os

router = APIRouter()

# Schema for new reports added by clicking on the map
class HazardReport(BaseModel):
    latitude: float
    longitude: float
    type: str
    description: str

# Function to dynamically load data from the CSV file
def load_hazards_from_csv():
    # Resolve the correct path to the datasets folder
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(BASE_DIR, '../../datasets/dummy_hazards.csv')
    
    hazards = []
    if os.path.exists(csv_path):
        try:
            df = pd.read_csv(csv_path)
            for index, row in df.iterrows():
                hazards.append({
                    "id": int(row['id']),
                    "latitude": float(row['latitude']),
                    "longitude": float(row['longitude']),
                    "type": str(row['type']),
                    "description": str(row['description'])
                })
        except Exception as e:
            print(f"Error reading CSV: {e}")
    else:
        # Fallback in case the CSV file is not found
        print("⚠️ dummy_hazards.csv not found! Loading fallback data.")
        hazards = [
            {"id": 1, "latitude": 18.5240, "longitude": 73.8520, "type": "System Note", "description": "Please place dummy_hazards.csv in datasets folder"}
        ]
    return hazards

# Global list loaded from CSV
reported_hazards = load_hazards_from_csv()

@router.get("/hazards")
def get_hazards():
    """Returns the hazards loaded from CSV and any newly added ones."""
    return reported_hazards

@router.post("/hazards")
def report_hazard(hazard: HazardReport):
    """Allows citizens to add a new hazard via the 3D Map."""
    new_id = len(reported_hazards) + 1
    new_hazard = hazard.model_dump() # Pydantic v2 support
    new_hazard["id"] = new_id
    reported_hazards.append(new_hazard)
    return {"message": "Hazard reported successfully!", "hazard": new_hazard}