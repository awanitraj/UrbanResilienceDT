from fastapi import APIRouter
from services.dashboard_service import get_system_stats

router = APIRouter()

@router.get("/stats")
def fetch_dashboard_stats():
    """Returns overall system health, active alerts, and top-level metrics."""
    return get_system_stats()