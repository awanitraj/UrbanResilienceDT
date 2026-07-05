from fastapi import APIRouter, HTTPException, BackgroundTasks
import traceback
from pydantic import BaseModel
from app.schemas import SensorData
from services.flood_service import predict_flood_risk
from services.notification_service import send_emergency_sms

router = APIRouter()

# --- SCHEMA FOR TWILIO ALERT ---
class AlertRequest(BaseModel):
    zone: str
    risk_score: float

# --- 1. EXISTING PREDICTION ROUTE ---
@router.post("/predict")
async def get_prediction(data: SensorData):
    try:
        # Debugging: Print incoming data to terminal
        print(f"DEBUG: Route received data: {data.model_dump()}")
        
        # Call the prediction service
        result = predict_flood_risk(data.model_dump())
        
        # Debugging: Print result before sending
        print(f"DEBUG: Service returned: {result}")
        
        return result

    except Exception as e:
        # Yeh part sabse important hai. 
        # Agar error aayega, toh terminal mein pura red trace print karega
        print("--- CRITICAL ERROR IN FLOOD PREDICT ROUTE ---")
        traceback.print_exc() 
        
        # Frontend ko error detail bhejega taaki console mein dikhe
        raise HTTPException(
            status_code=500, 
            detail=f"Internal Server Error: {str(e)}"
        )

# --- 2. NEW TWILIO ALERT ROUTE ---
@router.post("/alert")
async def trigger_flood_alert(payload: AlertRequest, bg_tasks: BackgroundTasks):
    try:
        print(f"DEBUG: Emergency Alert Triggered for {payload.zone} at Risk: {payload.risk_score}")
        
        # BackgroundTask use karne se API fast response degi aur SMS background mein chala jayega
        bg_tasks.add_task(send_emergency_sms, payload.risk_score, payload.zone)
        
        return {"status": "success", "message": f"Twilio SMS dispatched for {payload.zone}"}
        
    except Exception as e:
        print("--- CRITICAL ERROR IN TWILIO ALERT ROUTE ---")
        traceback.print_exc()
        raise HTTPException(
            status_code=500, 
            detail=f"Twilio Dispatch Error: {str(e)}"
        )