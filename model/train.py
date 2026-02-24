"""
Model Training — Financial Wellness Platform
Trains an XGBoost Regressor on UCI credit card data to predict wellness scores.
Generates SHAP explanations.
"""

import os
import sys
import json
import warnings
import joblib
import numpy as np
import pandas as pd
import shap
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from xgboost import XGBRegressor

warnings.filterwarnings("ignore")

ROOT = Path(__file__).parent.parent
sys.path.insert(0, str(ROOT))

MODEL_DIR = Path(__file__).parent
DATA_FILE = ROOT / "data" / "processed" / "customers.csv"

FEATURE_COLS = [
    "credit_utilization",
    "savings_ratio",
    "delinquency_risk",
    "payment_consistency",
    "emi_to_income_ratio",
    "missed_payments",
    "max_delay_months",
    "avg_bill_amount",
    "avg_payment",
    "credit_limit",
    "age",
    "estimated_income",
]

TARGET_COL = "wellness_score"


def load_data():
    if not DATA_FILE.exists():
        print("⚙️  Processed data not found. Running data loader first...")
        from data.loader import load_and_process
        load_and_process()
    df = pd.read_csv(DATA_FILE)
    print(f"📂 Loaded {len(df):,} customers from {DATA_FILE.name}")
    return df


def train_model(df: pd.DataFrame):
    valid_features = [c for c in FEATURE_COLS if c in df.columns]
    X = df[valid_features].fillna(0)
    y = df[TARGET_COL].fillna(df[TARGET_COL].median())

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    print(f"🏋️  Training XGBoost on {len(X_train):,} samples...")

    model = XGBRegressor(
        n_estimators=300,
        max_depth=6,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        random_state=42,
        n_jobs=-1,
        verbosity=0,
    )
    model.fit(
        X_train, y_train,
        eval_set=[(X_test, y_test)],
        verbose=False,
    )

    # ── Metrics ────────────────────────────────────────────────────────────
    preds = model.predict(X_test)
    rmse = np.sqrt(mean_squared_error(y_test, preds))
    mae = mean_absolute_error(y_test, preds)
    r2 = r2_score(y_test, preds)

    metrics = {"rmse": round(rmse, 3), "mae": round(mae, 3), "r2": round(r2, 4)}
    print(f"\n📈 Model Metrics:")
    print(f"   RMSE : {rmse:.3f}")
    print(f"   MAE  : {mae:.3f}")
    print(f"   R²   : {r2:.4f}")

    return model, X_test, y_test, valid_features, metrics


def compute_shap(model, X_test: pd.DataFrame, feature_cols: list):
    print("\n🔍 Computing SHAP values (TreeExplainer)...")
    explainer = shap.TreeExplainer(model)
    shap_values = explainer.shap_values(X_test)

    # Global summary bar plot
    fig, ax = plt.subplots(figsize=(10, 6))
    shap.summary_plot(
        shap_values, X_test,
        plot_type="bar", show=False,
        max_display=12,
    )
    plt.title("SHAP Feature Importance — Financial Wellness Score", fontsize=14)
    plt.tight_layout()
    shap_plot_path = MODEL_DIR / "shap_summary.png"
    plt.savefig(shap_plot_path, dpi=150, bbox_inches="tight")
    plt.close()
    print(f"   SHAP summary plot saved → {shap_plot_path}")

    return explainer


def save_artifacts(model, explainer, feature_cols: list, metrics: dict):
    model_path = MODEL_DIR / "wellness_model.pkl"
    meta_path = MODEL_DIR / "model_meta.json"

    joblib.dump({"model": model, "explainer": explainer, "features": feature_cols}, model_path)

    with open(meta_path, "w") as f:
        json.dump({
            "features": feature_cols,
            "metrics": metrics,
            "target": TARGET_COL,
            "algorithm": "XGBoostRegressor",
        }, f, indent=2)

    print(f"\n✅ Model saved → {model_path}")
    print(f"   Metadata  → {meta_path}")


if __name__ == "__main__":
    df = load_data()
    model, X_test, y_test, feature_cols, metrics = train_model(df)
    explainer = compute_shap(model, X_test, feature_cols)
    save_artifacts(model, explainer, feature_cols, metrics)
    print("\n🎉 Training complete!")
