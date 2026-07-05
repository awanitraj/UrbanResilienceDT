from fastapi import APIRouter
import requests

router = APIRouter()

@router.get("/live")
def get_live_weather():
    # Pimpri-Chinchwad / Pune live coordinates
    lat = 18.6298
    lon = 73.7997
    
    # Open-Meteo Free API (No Key Required)
    url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation&timezone=Asia/Kolkata"
    
    try:
        response = requests.get(url)
        data = response.json()
        current = data.get("current", {})
        
        temp = current.get("temperature_2m", 0)
        humidity = current.get("relative_humidity_2m", 0)
        wind_speed = current.get("wind_speed_10m", 0)
        precipitation = current.get("precipitation", 0)
        
        # Original Climate Safety Logic
        safety_status = "Normal (Safe)"
        status_color = "text-green-400"
        
        if precipitation > 20 or wind_speed > 45:
            safety_status = "CRITICAL: Extreme Weather"
            status_color = "text-red-500"
        elif precipitation > 5 or wind_speed > 25:
            safety_status = "WARNING: Moderate Risk"
            status_color = "text-yellow-400"
        elif temp > 40:
            safety_status = "ALERT: Heatwave Warning"
            status_color = "text-orange-500"

        return {
            "temperature": temp,
            "humidity": humidity,
            "wind_speed": wind_speed,
            "rainfall": precipitation,
            "safety_status": safety_status,
            "status_color": status_color,
            "location": "Pimpri-Chinchwad / Pune Zone"
        }
    except Exception as e:
        return {"error": "Weather API offline", "safety_status": "Unknown", "status_color": "text-slate-500"}