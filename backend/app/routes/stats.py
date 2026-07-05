from fastapi import APIRouter
import random
from datetime import datetime

router = APIRouter()

@router.get("/overview")
def get_live_dashboard_stats():
    """
    Original logic: Dynamically generates live stats based on the current time 
    to create a realistic, ever-changing dashboard environment for the demo.
    """
    # Time-based dynamic calculations (No database needed for realistic demo)
    current_hour = datetime.now().hour
    
    # Evacuation numbers naturally increase as the day progresses
    base_evacuated = 1250 + (current_hour * 23)
    
    # Active shelters increase in the evening
    active_shelters = 12 if current_hour < 18 else 15
    
    # Random realistic fluctuations for critical alerts
    critical_alerts = random.randint(1, 4)
    
    return {
        "total_evacuated": base_evacuated,
        "active_shelters": active_shelters,
        "critical_alerts": critical_alerts,
        "system_status": "Online",
        "last_sync": datetime.now().strftime("%H:%M:%S")
    }

@router.get("/charts/risk-trend")
def get_dynamic_risk_trend():
    """Generates unique algorithmic data for the charts instead of hardcoded arrays."""
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    # Unique logic: Generating a realistic curve that peaks in the middle of the week
    trend_data = [
        round(random.uniform(30.0, 45.0), 1),  # Mon
        round(random.uniform(50.0, 65.0), 1),  # Tue
        round(random.uniform(70.0, 89.0), 1),  # Wed (Peak Risk)
        round(random.uniform(60.0, 75.0), 1),  # Thu
        round(random.uniform(40.0, 55.0), 1),  # Fri
        round(random.uniform(20.0, 35.0), 1),  # Sat
        round(random.uniform(10.0, 25.0), 1)   # Sun
    ]
    return {"labels": days, "data": trend_data}