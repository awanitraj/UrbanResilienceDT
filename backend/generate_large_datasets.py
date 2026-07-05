import pandas as pd
import numpy as np
import os
from datetime import datetime, timedelta

# Create datasets directory if it doesn't exist
datasets_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datasets')
os.makedirs(datasets_dir, exist_ok=True)

print("🚀 Generating Large Synthetic Datasets for URDT...")

# ==========================================
# 1. GENERATE LARGE FLOOD SENSOR DATA
# ==========================================
# Generates 50,000 rows of historical daily weather & sensor data
n_records = 50000
np.random.seed(42)

# Start date 10 years ago
start_date = datetime.now() - timedelta(days=n_records)
dates = [start_date + timedelta(days=i) for i in range(n_records)]

print(f"Generating {n_records} rows of flood data...")

# Simulating realistic weather patterns (Exponential distribution for rainfall - mostly normal, sometimes extreme)
rainfall = np.random.exponential(scale=25.0, size=n_records)
rainfall = np.clip(rainfall, 0, 300) # Max 300mm

# River discharge correlates with rainfall + base flow
river_discharge = (rainfall * 6.5) + np.random.normal(150, 50, n_records)
river_discharge = np.clip(river_discharge, 50, 2000)

elevation = np.random.uniform(5.0, 60.0, n_records)
slope = np.random.uniform(0.5, 5.0, n_records)
drainage = np.random.uniform(0.5, 4.0, n_records)
ndvi = np.random.uniform(0.1, 0.6, n_records)

# Target Variable Logic: Flood happens if high rain + high discharge + low elevation + poor drainage
risk_score = (rainfall/300)*0.4 + (river_discharge/2000)*0.35 + ((60-elevation)/60)*0.15 + ((4-drainage)/4)*0.1
flood_occurred = np.where(risk_score > 0.65, 1, 0)

flood_df = pd.DataFrame({
    'date': dates,
    'rainfall_mm': np.round(rainfall, 2),
    'river_discharge_cumecs': np.round(river_discharge, 2),
    'elevation_m': np.round(elevation, 2),
    'slope_deg': np.round(slope, 2),
    'drainage_density': np.round(drainage, 2),
    'ndvi': np.round(ndvi, 2),
    'flood_occurred': flood_occurred
})
flood_df.to_csv(os.path.join(datasets_dir, 'flood_data.csv'), index=False)
print(f"✅ Saved flood_data.csv ({n_records} rows)")

# ==========================================
# 2. GENERATE LARGE POPULATION DATA
# ==========================================
# Generates 250 different city zones
n_zones = 250
print(f"Generating {n_zones} population zones...")

zone_ids = [f"Z{i+1}" for i in range(n_zones)]
zone_names = [f"City Sector {i+1}" for i in range(n_zones)]
populations = np.random.randint(10000, 250000, n_zones)
densities = populations / np.random.uniform(2.0, 15.0, n_zones) # Pop / Area

# Risk category based on density (Higher density = Higher risk during evacuation)
conditions = [
    (densities > 20000),
    (densities > 10000),
    (densities > 5000)
]
choices = ['Very High', 'High', 'Moderate']
risk_categories = np.select(conditions, choices, default='Low')

pop_df = pd.DataFrame({
    'zone_id': zone_ids,
    'zone_name': zone_names,
    'total_population': populations,
    'density_per_sq_km': np.round(densities, 0).astype(int),
    'risk_category': risk_categories
})
pop_df.to_csv(os.path.join(datasets_dir, 'population.csv'), index=False)
print(f"✅ Saved population.csv ({n_zones} rows)")

# ==========================================
# 3. GENERATE LARGE SHELTER DATA
# ==========================================
# Generates 500 shelters across the city
n_shelters = 500
print(f"Generating {n_shelters} shelters...")

shelter_ids = [f"S{i+1}" for i in range(n_shelters)]
locations = [f"Relief Camp {i+1}" for i in range(n_shelters)]
capacities = np.random.choice([1000, 2500, 5000, 10000], n_shelters)

# Randomly assign occupied values (some empty, some full)
occupancy_rates = np.random.uniform(0.1, 0.98, n_shelters)
occupied = np.round(capacities * occupancy_rates).astype(int)

# Status based on remaining capacity
availabilities = capacities - occupied
statuses = np.where(availabilities < 500, 'High', np.where(availabilities < 1500, 'Low', 'Available'))

# Spread coordinates around Pune center (18.5204, 73.8567)
latitudes = np.random.normal(18.5204, 0.05, n_shelters)
longitudes = np.random.normal(73.8567, 0.05, n_shelters)

shelter_df = pd.DataFrame({
    'id': shelter_ids,
    'location': locations,
    'capacity': capacities,
    'occupied': occupied,
    'status': statuses,
    'latitude': np.round(latitudes, 6),
    'longitude': np.round(longitudes, 6)
})
shelter_df.to_csv(os.path.join(datasets_dir, 'shelters.csv'), index=False)
print(f"✅ Saved shelters.csv ({n_shelters} rows)")

print("🎉 ALL LARGE DATASETS GENERATED SUCCESSFULLY!")