from fastapi import APIRouter
import numpy as np
from datetime import datetime, timedelta

router = APIRouter()

@router.get("/timeline")
def get_risk_forecast():
    # Simulate AI forecasting logic for the next 12 hours
    now = datetime.now()
    timeline = []
    
    # Mocking a rising risk scenario for demonstration
    base_risk = 45.0
    for i in range(0, 13, 2): # Every 2 hours
        # Adding some "volatility" and a "rising trend" to simulate a storm coming
        future_time = (now + timedelta(hours=i)).strftime("%H:%M")
        predicted_risk = base_risk + (i * 3.5) + np.random.uniform(-2, 5)
        
        timeline.append({
            "time": future_time,
            "risk": round(min(predicted_risk, 98.0), 1),
            "status": "High" if predicted_risk > 75 else "Moderate" if predicted_risk > 40 else "Low"
        })
        
    return {
        "forecast_horizon": "12 Hours",
        "data": timeline,
        "early_warning_message": "🚨 Heavy inflow detected upstream. Risk likely to peak in T+8 hours."
    }