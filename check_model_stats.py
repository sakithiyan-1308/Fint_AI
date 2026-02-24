import pandas as pd
import numpy as np
import joblib
import json
from pathlib import Path
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# Paths
ROOT = Path(r"d:\Fint AI")
MODEL_FILE = ROOT / "model" / "wellness_model.pkl"
DATA_FILE = ROOT / "data" / "processed" / "customers.csv"

def calculate_detailed_metrics():
    print("🧪 Fint AI Model Validation Suite")
    print("="*40)
    
    # 1. Load Data
    if not DATA_FILE.exists():
        print(f"❌ Data file not found at {DATA_FILE}")
        return
    
    df = pd.read_csv(DATA_FILE)
    
    # 2. Load Model
    if not MODEL_FILE.exists():
        print(f"❌ Model file not found at {MODEL_FILE}")
        return
        
    artifacts = joblib.load(MODEL_FILE)
    model = artifacts["model"]
    features = artifacts["features"]
    
    X = df[features].fillna(0)
    y_true = df["wellness_score"]
    
    # 3. Predict
    y_pred = model.predict(X)
    
    # 4. Calculate Scores
    mae = mean_absolute_error(y_true, y_pred)
    mse = mean_squared_error(y_true, y_pred)
    rmse = np.sqrt(mse)
    r2 = r2_score(y_true, y_pred)
    
    # 5. Descriptive Stats
    mean_actual = np.mean(y_true)
    mean_pred = np.mean(y_pred)
    std_actual = np.std(y_true)
    
    print(f"📊 Regression Metrics:")
    print(f"   ├─ Mean Absolute Error (MAE)  : {mae:.4f}")
    print(f"   ├─ Mean Squared Error (MSE)   : {mse:.4f}")
    print(f"   ├─ Root Mean Squared Error    : {rmse:.4f}")
    print(f"   └─ R-Squared (R²) Score       : {r2:.4f}")
    
    print(f"\n📈 Distribution Statistics:")
    print(f"   ├─ Mean Wellness Score (Actual): {mean_actual:.2f}")
    print(f"   ├─ Mean Wellness Score (Pred)  : {mean_pred:.2f}")
    print(f"   └─ Standard Deviation (Actual) : {std_actual:.2f}")
    
    print("\n✅ Validation complete.")

if __name__ == "__main__":
    calculate_detailed_metrics()
