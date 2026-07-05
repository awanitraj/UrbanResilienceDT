from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ShelterData  # Tune models.py mein iska naam ShelterData rakha hai
from app.schemas import ShelterCreate
from services.shelter_service import allocate_shelters

router = APIRouter()

# --- TERA ALGORITHM WALA ROUTE ---
@router.get("/allocate")
def get_shelter_allocations():
    return allocate_shelters()

# --- REAL PERMANENT CRUD ROUTES ---

# GET: Fetch all active shelters from Database
@router.get("/")
def get_all_shelters(db: Session = Depends(get_db)):
    return db.query(ShelterData).all()

# POST: Add new shelter permanently
@router.post("/")
def create_shelter(shelter: ShelterCreate, db: Session = Depends(get_db)):
    # Check if ID already exists
    existing_shelter = db.query(ShelterData).filter(ShelterData.id == shelter.id).first()
    if existing_shelter:
        raise HTTPException(status_code=400, detail=f"Shelter ID {shelter.id} already exists!")
        
    new_shelter = ShelterData(**shelter.model_dump())
    db.add(new_shelter)
    db.commit() # Yeh data ko hard drive/database mein save kar dega!
    db.refresh(new_shelter)
    return new_shelter

# PUT: Update existing shelter (Editing capacity, status, etc.)
@router.put("/{shelter_id}")
def update_shelter(shelter_id: str, shelter_update: ShelterCreate, db: Session = Depends(get_db)):
    shelter = db.query(ShelterData).filter(ShelterData.id == shelter_id).first()
    if not shelter:
        raise HTTPException(status_code=404, detail="Shelter not found")
        
    for key, value in shelter_update.model_dump().items():
        setattr(shelter, key, value)
        
    db.commit()
    db.refresh(shelter)
    return shelter

# DELETE: Remove shelter completely
@router.delete("/{shelter_id}")
def delete_shelter(shelter_id: str, db: Session = Depends(get_db)):
    shelter = db.query(ShelterData).filter(ShelterData.id == shelter_id).first()
    if not shelter:
        raise HTTPException(status_code=404, detail="Shelter not found")
        
    db.delete(shelter)
    db.commit() # Deletion ko pakka kar dega
    return {"message": f"Shelter {shelter_id} permanently deleted"}