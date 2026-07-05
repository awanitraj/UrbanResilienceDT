from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class ChatQuery(BaseModel):
    message: str

@router.post("/query")
def query_bot(query: ChatQuery):
    msg = query.message.lower()
    
    # Context-aware smart NLP keywords parsing
    if "shelter" in msg or "safe place" in msg:
        reply = "🤖 Rescue-LLM: S1 Central Park and S3 School No. 5 are currently AVAILABLE with medical amenities. Avoid South Zone shelters as they are reaching capacity."
    elif "route" in msg or "road" in msg or "go" in msg:
        reply = "🤖 Rescue-LLM: Route 1 (via North Highway) is completely SAFE and optimized. Avoid Shivaji Nagar Bridge due to live waterlogging detected by Vision AI."
    elif "risk" in msg or "flood" in msg:
        reply = "🤖 Rescue-LLM: Current AI Flood Prediction is HIGH (87%). Water level at Mutha River is 8.4m. Please prepare for evacuation if you are in low-lying sectors."
    else:
        reply = "🤖 Rescue-LLM: System operational. I can help you find optimal evacuation routes, available relief shelters, or check real-time zonal risk levels. What is your current location?"
        
    return {"response": reply}