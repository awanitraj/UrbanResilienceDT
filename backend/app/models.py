from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime
from app.database import Base

class SensorRecord(Base):
    __tablename__ = "sensor_records"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    rainfall_mm = Column(Float)
    river_discharge_cumecs = Column(Float)
    elevation_m = Column(Float)
    drainage_density = Column(Float)
    flood_occurred = Column(Integer)

class ShelterData(Base):
    __tablename__ = "shelters"
    
    id = Column(String, primary_key=True, index=True)
    location = Column(String)
    capacity = Column(Integer)
    occupied = Column(Integer)
    status = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
def __repr__(self):
        return f"<Shelter(id='{self.id}', location='{self.location}')>"
class PopulationData(Base):
    __tablename__ = "population_zones"
    
    zone_id = Column(String, primary_key=True, index=True)
    zone_name = Column(String)
    total_population = Column(Integer)
    density_per_sq_km = Column(Integer)
    risk_category = Column(String)