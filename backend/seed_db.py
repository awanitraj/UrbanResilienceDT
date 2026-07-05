import pandas as pd
import os
from sqlalchemy.orm import Session
from app.database import engine, Base, SessionLocal
from app.models import ShelterData, PopulationData, SensorRecord

print("🔄 Initializing database tables...")
Base.metadata.create_all(bind=engine)

def seed_data():
    db: Session = SessionLocal()
    datasets_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datasets')

    try:
        # 1. Seed Shelters
        print("📥 Seeding shelters data...")
        shelter_df = pd.read_csv(os.path.join(datasets_dir, 'shelters.csv'))
        for _, row in shelter_df.iterrows():
            if not db.query(ShelterData).filter(ShelterData.id == row['id']).first():
                db.add(ShelterData(**row.to_dict()))

        # 2. Seed Population Zones
        print("📥 Seeding population data...")
        pop_df = pd.read_csv(os.path.join(datasets_dir, 'population.csv'))
        for _, row in pop_df.iterrows():
            if not db.query(PopulationData).filter(PopulationData.zone_id == row['zone_id']).first():
                db.add(PopulationData(**row.to_dict()))

        # 3. Seed Flood Data (FAST BULK INSERT for 50,000 rows)
        print("📥 Seeding 50,000 historical sensor records (This may take a few seconds)...")
        db.query(SensorRecord).delete() # Clear old data
        
        flood_df = pd.read_csv(os.path.join(datasets_dir, 'flood_data.csv'))
        records = flood_df.to_dict(orient='records')
        
        bulk_records = [
            SensorRecord(
                timestamp=pd.to_datetime(r['date']),
                rainfall_mm=r['rainfall_mm'],
                river_discharge_cumecs=r['river_discharge_cumecs'],
                elevation_m=r['elevation_m'],
                drainage_density=r['drainage_density'],
                flood_occurred=int(r['flood_occurred'])
            ) for r in records
        ]
        db.bulk_save_objects(bulk_records)
        
        db.commit()
        print("🎉 Database successfully populated with Large Dataset!")

    except Exception as e:
        db.rollback()
        print(f"❌ Error during seeding: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()