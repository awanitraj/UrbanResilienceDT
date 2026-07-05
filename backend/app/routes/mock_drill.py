from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

drill_state = {
    "start_point": [73.7600, 18.6400],
    "end_point": [73.8200, 18.5900],
    "active_route_index": 0,
    "blocked_route_indices": []
}

class ToggleRequest(BaseModel):
    route_index: int
    total_routes: int

@router.get("/live-status")
def get_live_route_status():
    return drill_state

@router.post("/toggle-route")
def toggle_route_status(req: ToggleRequest):
    idx = req.route_index
    total = req.total_routes

    # 1. Block/Unblock toggle
    if idx in drill_state["blocked_route_indices"]:
        drill_state["blocked_route_indices"].remove(idx)
    else:
        drill_state["blocked_route_indices"].append(idx)

    # 2. STRICT CHECK: Agar active route block ho gaya hai, toh naya dhoondho
    if drill_state["active_route_index"] in drill_state["blocked_route_indices"]:
        found_new = False
        for i in range(total):
            if i not in drill_state["blocked_route_indices"]:
                drill_state["active_route_index"] = i
                found_new = True
                break
        if not found_new:
            drill_state["active_route_index"] = -1 # Sab block ho gaye
            
    return drill_state