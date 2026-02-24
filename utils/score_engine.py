"""
Score Engine — formula-based wellness score (no model required).
Used as a lightweight standalone calculator in the Streamlit what-if simulator.
"""

import numpy as np


def compute_score(
    credit_utilization: float,
    savings_ratio: float,
    delinquency_risk: float,
    noise: float = 0.0,
) -> float:
    """
    Financial Wellness Score formula:
      Score = 0.4*(1 - CU) + 0.3*(SR) + 0.3*(1 - DR)
    scaled to 0–100.
    """
    cu = float(np.clip(credit_utilization, 0, 1))
    sr = float(np.clip(savings_ratio, 0, 1))
    dr = float(np.clip(delinquency_risk, 0, 1))
    raw = 0.4 * (1 - cu) + 0.3 * sr + 0.3 * (1 - dr)
    score = float(np.clip((raw + noise) * 100, 0, 100))
    return round(score, 2)


def score_from_raw(
    credit_used: float,
    credit_limit: float,
    monthly_income: float,
    monthly_savings: float,
    missed_payments: int,
    max_delay_months: int,
) -> dict:
    """
    Compute wellness score from raw customer inputs.
    Returns score + all intermediate ratios.
    """
    cu = credit_used / max(credit_limit, 1)
    sr = monthly_savings / max(monthly_income, 1)
    dr = min(1.0, (missed_payments * 0.15) + (max_delay_months / 9) * 0.4)

    score = compute_score(cu, sr, dr)
    risk = "Low" if score >= 70 else ("Medium" if score >= 45 else "High")

    return {
        "wellness_score": score,
        "risk_tier": risk,
        "credit_utilization": round(cu, 4),
        "savings_ratio": round(sr, 4),
        "delinquency_risk": round(dr, 4),
    }


def extract_profile_features(p) -> dict:
    """
    Centralized mapping from CustomerProfile model to ML feature vector.
    """
    income = max(float(p.monthly_income or 0), 1.0)
    limit  = max(float(p.credit_limit or 0), 1.0)
    savings_ratio = min(float(p.monthly_savings or 0) / income, 1.0)
    credit_util   = min(float(p.credit_used or 0) / limit, 1.0)
    emi_ratio      = min(float(p.loan_emi or 0) / income, 1.0)
    
    return {
        "credit_utilization": round(credit_util, 4),
        "savings_ratio":      round(savings_ratio, 4),
        "delinquency_risk":   round(float(p.delinquency_risk or 0), 4),
        "emi_to_income_ratio": round(emi_ratio, 4),
        "missed_payments":    int(p.missed_payments or 0),
        "payment_consistency": max(0.0, round(1 - float(p.delinquency_risk or 0), 4)),
        "max_delay_months":   int(int(p.missed_payments or 0) * 1.5),
        "avg_bill_amount":    round(float(p.credit_used or 0) / 6, 2),
        "avg_payment":        round(float(p.monthly_savings or 0) * 0.8, 2),
        "credit_limit":       float(p.credit_limit or 0),
        "estimated_income":   float(p.monthly_income or 0),
        "age":                int(p.age or 35),
    }


def update_wellness_score(db, profile):
    """
    Re-runs the ML pipeline (or fallback) and updates the profile in DB.
    """
    features = extract_profile_features(profile)
    
    try:
        from model.predict import predict_wellness
        ml_result = predict_wellness(features)
        score = ml_result["wellness_score"]
        risk_tier = ml_result["risk_tier"]
    except Exception:
        # Fallback to formula
        res = score_from_raw(
            credit_used=profile.credit_used,
            credit_limit=profile.credit_limit,
            monthly_income=profile.monthly_income,
            monthly_savings=profile.monthly_savings,
            missed_payments=profile.missed_payments,
            max_delay_months=int(profile.missed_payments or 0) * 1.5
        )
        score = res["wellness_score"]
        risk_tier = res["risk_tier"]

    profile.wellness_score = round(float(score), 2)
    profile.risk_tier = risk_tier
    if db:
        db.commit()
    return profile
