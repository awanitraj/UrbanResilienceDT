from fastapi import APIRouter
from fastapi.responses import StreamingResponse
import sys
import os

# Ensure the services module can be imported
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from services.vision_service import generate_frames

router = APIRouter()

@router.get("/video_feed")
def video_feed():
    """Returns the live video stream from YOLOv8"""
    return StreamingResponse(generate_frames(), media_type="multipart/x-mixed-replace; boundary=frame")