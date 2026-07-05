# Urban Resilience Digital Twin (URDT) 🏙️

An AI-driven prototype for urban disaster prediction, shelter allocation, and resilient communication.

## Directory Structure
- `/backend`: FastAPI server, ML models (XGBoost/LSTM), and simulation services.
- `/frontend`: ReactJS application (Vite) with TailwindCSS for the dashboard.

## Quick Start

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000