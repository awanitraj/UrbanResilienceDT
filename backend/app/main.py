from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Yahan 'mock_drill' add kiya gaya hai
from app.routes import dashboard, flood, route, shelter, explain, vision, crowd, chat, simulate, weather, forecast, stats, mock_drill

app = FastAPI()

# SABSE PEHLE MIDDLEWARE LAGAO
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], # React ka port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# .
# ... tera baaki code yahan hoga ...

# ALL ROUTES REGISTERED
app.include_router(dashboard.router, prefix="/api/v1/dashboard", tags=["Dashboard"])
app.include_router(flood.router, prefix="/api/v1/flood", tags=["Flood Prediction"])
app.include_router(shelter.router, prefix="/api/v1/shelter", tags=["Shelter Allocation"])
app.include_router(route.router, prefix="/api/v1/route", tags=["Route Optimization"])
app.include_router(explain.router, prefix="/api/v1/explain", tags=["Explainable AI"])
app.include_router(vision.router, prefix="/api/v1/vision", tags=["Computer Vision"])
app.include_router(crowd.router, prefix="/api/v1/crowd", tags=["Crowdsourcing"])
app.include_router(chat.router, prefix="/api/v1/chat", tags=["Rescue Chatbot"])
app.include_router(simulate.router, prefix="/api/v1/simulate", tags=["What-If Simulation"])
app.include_router(weather.router, prefix="/api/v1/weather", tags=["Live Weather"])
app.include_router(forecast.router, prefix="/api/v1/forecast", tags=["Risk Forecasting"])
app.include_router(stats.router, prefix="/api/v1/stats", tags=["Live Statistics"])

# NAYA ROUTE: Mock Drill / 3D Map ke liye
app.include_router(mock_drill.router, prefix="/api/v1/mock-drill", tags=["Mock Drill"])

@app.get("/")
def read_root():
    return {"message": "ALL SYSTEMS OPERATIONAL."}