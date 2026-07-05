import pandas as pd
import xgboost as xgb
import pickle
import os

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
dataset_path = os.path.join(BASE_DIR, '../datasets/flood_data.csv')
model_path = os.path.join(BASE_DIR, '../saved_models/flood_xgb.pkl')

print("🚀 Loading Large Dataset for Training...")
df = pd.read_csv(dataset_path)

# Prepare Features (X) and Target (y)
X = df.drop(['date', 'flood_occurred'], axis=1)
y = df['flood_occurred']

# Calculate Imbalance Ratio
# Tumhare counts: 0 -> 49989, 1 -> 11
counts = y.value_counts()
negative_count = counts[0]
positive_count = counts[1]
weight_ratio = negative_count / positive_count 

print(f"⚖️ Class Imbalance detected. Weighting positive class by: {weight_ratio:.2f}")

print(f"🧠 Training XGBoost Model on {len(df)} records. Please wait...")

# UPDATE: scale_pos_weight add kiya hai
model = xgb.XGBClassifier(
    use_label_encoder=False, 
    eval_metric='logloss',
    scale_pos_weight=weight_ratio  # <--- YAHI HAI ASLI FIX
)

print("DEBUG: Training Columns Order:", X.columns.tolist())
model.fit(X, y)

os.makedirs(os.path.dirname(model_path), exist_ok=True)
with open(model_path, 'wb') as f:
    pickle.dump(model, f)

print(f"✅ Model trained successfully and saved at {model_path}")