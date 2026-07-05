import cv2
from ultralytics import YOLO
import os
import numpy as np

# Load YOLOv8 Nano model (Lightweight & Fast)
model = YOLO('yolov8n.pt')

def generate_frames():
    # Dynamically resolve the absolute path to the video file
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    video_path = os.path.join(BASE_DIR, '../datasets/cctv_feed.mp4')
    
    # Fail-safe: Agar video file nahi milti hai, toh black warning screen bhejein (No Crash!)
    if not os.path.exists(video_path):
        frame = np.zeros((480, 640, 3), dtype=np.uint8)
        cv2.putText(frame, "CCTV FEED OFFLINE", (150, 240), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 2)
        cv2.putText(frame, "Place cctv_feed.mp4 in datasets folder", (60, 280), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 1)
        ret, buffer = cv2.imencode('.jpg', frame)
        yield (b'--frame\r\nContent-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')
        return

    cap = cv2.VideoCapture(video_path)

    while True:
        success, frame = cap.read()
        if not success:
            # Loop the video if it ends
            cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
            continue

        # AI Detection
        results = model(frame, stream=True, verbose=False)

        for r in results:
            boxes = r.boxes
            for box in boxes:
                cls = int(box.cls[0])
                if cls in [0, 2]: 
                    x1, y1, x2, y2 = box.xyxy[0]
                    x1, y1, x2, y2 = int(x1), int(y1), int(x2), int(y2)
                    
                    label = "Person Detected" if cls == 0 else "Vehicle Stuck"
                    color = (0, 0, 255) if cls == 0 else (0, 165, 255) # Red for person, Orange for vehicle
                    
                    cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
                    cv2.putText(frame, label, (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)

        ret, buffer = cv2.imencode('.jpg', frame)
        frame_bytes = buffer.tobytes()

        yield (b'--frame\r\nContent-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')