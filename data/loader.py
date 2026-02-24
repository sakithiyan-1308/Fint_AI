"""
Data Loader — Financial Wellness Platform
Downloads the UCI 'Default of Credit Card Clients' dataset (30,000 real bank customers)
and engineers a unified Customer 360° feature set for wellness scoring.
"""

import os
import numpy as np
import pandas as pd
from pathlib import Path

PROCESSED_DIR = Path(__file__).parent / "processed"
PROCESSED_FILE = PROCESSED_DIR / "customers.csv"


def load_uci_dataset() -> pd.DataFrame:
    """Download and return UCI Credit Card Default dataset via ucimlrepo."""
    print("📥 Downloading UCI 'Default of Credit Card Clients' dataset...")
    try:
        from ucimlrepo import fetch_ucirepo
        dataset = fetch_ucirepo(id=350) 
        X = dataset.data.features
        y = dataset.data.targets
        df = pd.concat([X, y], axis=1)
        
        # UCI Repo ID 350 often returns generic X1...X23 and Y
        # We need to map them to real names if they are generic
        column_map = {
            "X1": "LIMIT_BAL", "X2": "SEX", "X3": "EDUCATION", "X4": "MARRIAGE", "X5": "AGE",
            "X6": "PAY_0", "X7": "PAY_2", "X8": "PAY_3", "X9": "PAY_4", "X10": "PAY_5", "X11": "PAY_6",
            "X12": "BILL_AMT1", "X13": "BILL_AMT2", "X14": "BILL_AMT3", "X15": "BILL_AMT4", "X16": "BILL_AMT5", "X17": "BILL_AMT6",
            "X18": "PAY_AMT1", "X19": "PAY_AMT2", "X20": "PAY_AMT3", "X21": "PAY_AMT4", "X22": "PAY_AMT5", "X23": "PAY_AMT6",
            "Y": "default.payment.next.month"
        }
        # Only rename if generic columns exist
        if "X1" in df.columns:
            df = df.rename(columns=column_map)
            
        print(f"✅ UCI dataset loaded and mapped: {df.shape[0]:,} rows")
        return df
    except Exception as e:
        print(f"⚠️  Could not download UCI dataset: {e}")
        return _synthetic_fallback()


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Convert raw UCI columns into Customer 360° wellness features.

    UCI columns used:
      LIMIT_BAL, PAY_0..PAY_6, BILL_AMT1..6, PAY_AMT1..6,
      AGE, SEX, EDUCATION, MARRIAGE, default.payment.next.month
    """
    out = pd.DataFrame()

    # ── Customer identifier ────────────────────────────────────────────────
    out["customer_id"] = [f"CUST{str(i+1).zfill(5)}" for i in range(len(df))]

    # ── Credit Utilization ─────────────────────────────────────────────────
    # Average of 6-month bill amounts / credit limit
    bill_cols = [c for c in df.columns if c.startswith("BILL_AMT")]
    if bill_cols:
        avg_bill = df[bill_cols].clip(lower=0).mean(axis=1)
    else:
        avg_bill = 0
    limit = df.get("LIMIT_BAL", pd.Series(np.ones(len(df)) * 50000))
    out["credit_limit"] = limit.clip(lower=1)
    out["avg_bill_amount"] = avg_bill
    out["credit_utilization"] = (avg_bill / out["credit_limit"].clip(lower=1)).clip(0, 1)

    # ── Payment Behaviour ───────────────────────────────────────────────────
    pay_cols = [c for c in df.columns if c.startswith("PAY_AMT")]
    if pay_cols:
        out["total_payments_6m"] = df[pay_cols].clip(lower=0).sum(axis=1)
        out["avg_payment"] = df[pay_cols].clip(lower=0).mean(axis=1)
    else:
        out["total_payments_6m"] = 0
        out["avg_payment"] = 0

    # ── Repayment Status History ───────────────────────────────────────────
    # PAY_0..PAY_6: positive = months delayed, -1 = paid, -2 = no consumption
    pay_status_cols = ["PAY_0", "PAY_2", "PAY_3", "PAY_4", "PAY_5", "PAY_6"]
    pay_status_cols = [c for c in pay_status_cols if c in df.columns]
    if pay_status_cols:
        delayed = df[pay_status_cols].clip(lower=0)  # keep only delays
        out["missed_payments"] = (delayed > 0).sum(axis=1)
        out["max_delay_months"] = delayed.max(axis=1)
    else:
        out["missed_payments"] = 0
        out["max_delay_months"] = 0

    # ── Payment Consistency Score ──────────────────────────────────────────
    # Fraction of months with no delay
    n_months = max(len(pay_status_cols), 1)
    out["payment_consistency"] = 1 - (out["missed_payments"] / n_months).clip(0, 1)

    # ── Income Proxy (estimated from payment capacity) ─────────────────────
    # Heuristic: income ≈ 3× average monthly payment + bill amount covered
    out["estimated_income"] = (out["avg_payment"] * 3 + out["avg_bill_amount"] * 0.2).clip(lower=5000)

    # ── Savings Ratio (proxy) ──────────────────────────────────────────────
    # savings ~ income - bills paid
    estimated_savings = (out["estimated_income"] - out["avg_bill_amount"]).clip(lower=0)
    out["savings_ratio"] = (estimated_savings / out["estimated_income"].clip(lower=1)).clip(0, 1)

    # ── Delinquency Risk ───────────────────────────────────────────────────
    if "default.payment.next.month" in df.columns:
        out["delinquency_label"] = df["default.payment.next.month"].fillna(0).astype(int)
    elif "y" in df.columns:
        out["delinquency_label"] = df["y"].fillna(0).astype(int)
    else:
        out["delinquency_label"] = 0

    # Smooth delinquency risk using label + delay history
    delay_score = (out["max_delay_months"] / 9).clip(0, 1)  # normalise 0–9 months → 0–1
    out["delinquency_risk"] = (
        0.6 * out["delinquency_label"] + 0.4 * delay_score
    ).clip(0, 1)

    # ── Demographics ───────────────────────────────────────────────────────
    out["age"] = df.get("AGE", pd.Series(np.random.randint(22, 60, len(df)))).fillna(30).astype(int)
    out["education"] = df.get("EDUCATION", pd.Series(np.ones(len(df)))).fillna(1).astype(int)
    out["marriage"] = df.get("MARRIAGE", pd.Series(np.ones(len(df)))).fillna(1).astype(int)

    # ── EMI-to-Income Ratio ────────────────────────────────────────────────
    # Approximate EMI from average bill amount
    out["loan_emi"] = (out["avg_bill_amount"] * 0.15).clip(lower=0)
    out["emi_to_income_ratio"] = (out["loan_emi"] / out["estimated_income"].clip(lower=1)).clip(0, 1)

    # ── Wellness Score (Target) ────────────────────────────────────────────
    # Formula: Score = 0.4*(1-CU) + 0.3*(SR) + 0.3*(1-DR)
    raw = (
        0.4 * (1 - out["credit_utilization"]) +
        0.3 * out["savings_ratio"] +
        0.3 * (1 - out["delinquency_risk"])
    )
    # Add small noise for realism, clip to [0,1], scale to 0–100
    noise = np.random.normal(0, 0.02, len(out))
    out["wellness_score"] = (raw + noise).clip(0, 1) * 100

    # ── Risk Tier ─────────────────────────────────────────────────────────
    def assign_risk(score):
        if score >= 70:
            return "Low"
        elif score >= 45:
            return "Medium"
        else:
            return "High"

    out["risk_tier"] = out["wellness_score"].apply(assign_risk)

    return out


def _synthetic_fallback(n=5000) -> pd.DataFrame:
    """Minimal synthetic fallback if UCI download fails."""
    np.random.seed(42)
    limit = np.random.randint(10000, 500000, n)
    bills = np.column_stack([np.random.randint(0, lim, 6) for lim in limit]).T
    pay_amts = bills * np.random.uniform(0.1, 1.1, bills.shape)
    pay_status = np.random.randint(-2, 4, (n, 6))
    default = np.random.binomial(1, 0.22, n)
    df = pd.DataFrame({
        "LIMIT_BAL": limit,
        "AGE": np.random.randint(22, 65, n),
        "EDUCATION": np.random.choice([1, 2, 3, 4], n),
        "MARRIAGE": np.random.choice([1, 2, 3], n),
        "default.payment.next.month": default,
    })
    for i, c in enumerate(["BILL_AMT1", "BILL_AMT2", "BILL_AMT3", "BILL_AMT4", "BILL_AMT5", "BILL_AMT6"]):
        df[c] = np.random.randint(0, 80000, n)
    for i, c in enumerate(["PAY_AMT1", "PAY_AMT2", "PAY_AMT3", "PAY_AMT4", "PAY_AMT5", "PAY_AMT6"]):
        df[c] = np.random.randint(0, 30000, n)
    for i, c in enumerate(["PAY_0", "PAY_2", "PAY_3", "PAY_4", "PAY_5", "PAY_6"]):
        df[c] = np.random.randint(-2, 5, n)
    return df


def load_and_process(force_refresh: bool = False) -> pd.DataFrame:
    """Main entry point: returns processed Customer 360° DataFrame."""
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

    if PROCESSED_FILE.exists() and not force_refresh:
        print(f"📂 Loading cached processed data from {PROCESSED_FILE}")
        return pd.read_csv(PROCESSED_FILE)

    raw_df = load_uci_dataset()
    processed_df = engineer_features(raw_df)
    processed_df.to_csv(PROCESSED_FILE, index=False)
    print(f"✅ Processed data saved → {PROCESSED_FILE} ({len(processed_df):,} customers)")
    return processed_df


if __name__ == "__main__":
    df = load_and_process(force_refresh=True)
    print("\n📊 Feature Summary:")
    print(df[["credit_utilization", "savings_ratio", "delinquency_risk", "wellness_score", "risk_tier"]].describe())
    print("\nRisk distribution:")
    print(df["risk_tier"].value_counts())
