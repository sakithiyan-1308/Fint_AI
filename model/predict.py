"""
Prediction Module — Financial Wellness Platform
Loads saved model and provides inference + SHAP explanations for individual customers.
"""

import json
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from typing import Dict, Any, List, Tuple

MODEL_DIR = Path(__file__).parent
MODEL_PATH = MODEL_DIR / "wellness_model.pkl"
META_PATH = MODEL_DIR / "model_meta.json"

_cache = {}


def _load_model():
    if "model" not in _cache:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Model not found at {MODEL_PATH}. Run `python model/train.py` first."
            )
        artifact = joblib.load(MODEL_PATH)
        _cache["model"] = artifact["model"]
        _cache["explainer"] = artifact["explainer"]
        _cache["features"] = artifact["features"]
    return _cache["model"], _cache["explainer"], _cache["features"]


def predict_wellness(customer: Dict[str, Any]) -> Dict[str, Any]:
    """
    Predict Financial Wellness Score + SHAP explanation for one customer.

    Parameters
    ----------
    customer : dict with financial features (may be partial; missing → 0)

    Returns
    -------
    dict with:
      wellness_score (float, 0-100)
      risk_tier (str)
      shap_values (dict feature→value)
      top_factors (list of tuples (feature, impact, direction))
      explanation_en (str)
      explanation_ta (str)
    """
    model, explainer, features = _load_model()

    # Build feature vector
    row = {f: customer.get(f, 0) for f in features}
    X = pd.DataFrame([row])[features]

    score = float(np.clip(model.predict(X)[0], 0, 100))
    risk_tier = _get_risk_tier(score)

    # SHAP explanation
    shap_vals = explainer.shap_values(X)[0]
    shap_dict = {f: round(float(v), 4) for f, v in zip(features, shap_vals)}

    # Top 3 positive and negative factors
    sorted_shap = sorted(shap_dict.items(), key=lambda x: abs(x[1]), reverse=True)
    top_factors = [
        (feat, val, "positive" if val > 0 else "negative")
        for feat, val in sorted_shap[:6]
    ]

    explanation_en = _explain_en(score, risk_tier, top_factors)
    explanation_ta = _explain_ta(score, risk_tier, top_factors)

    return {
        "wellness_score": round(score, 2),
        "risk_tier": risk_tier,
        "shap_values": shap_dict,
        "top_factors": top_factors,
        "explanation_en": explanation_en,
        "explanation_ta": explanation_ta,
    }


def _get_risk_tier(score: float) -> str:
    if score >= 70:
        return "Low"
    elif score >= 45:
        return "Medium"
    return "High"


def _explain_en(score: float, risk: str, factors: List[Tuple]) -> str:
    lines = [f"Your Financial Wellness Score is {score:.0f}/100 — {risk} Risk."]
    pos = [(f, v) for f, v, d in factors if d == "positive"][:2]
    neg = [(f, v) for f, v, d in factors if d == "negative"][:2]
    feature_labels = {
        "credit_utilization": "credit card utilization",
        "savings_ratio": "savings rate",
        "delinquency_risk": "delinquency risk",
        "payment_consistency": "payment consistency",
        "emi_to_income_ratio": "EMI-to-income ratio",
        "missed_payments": "missed payments",
        "max_delay_months": "payment delay history",
        "avg_bill_amount": "average monthly bills",
        "avg_payment": "average payments made",
        "credit_limit": "credit limit size",
        "age": "customer age profile",
        "estimated_income": "estimated income level",
    }
    if pos:
        strengths = ", ".join(feature_labels.get(f, f) for f, _ in pos)
        lines.append(f"✅ Strengths: {strengths} are working in your favor.")
    if neg:
        concerns = ", ".join(feature_labels.get(f, f) for f, _ in neg)
        lines.append(f"⚠️  Areas to improve: {concerns} are reducing your score.")
    if risk == "High":
        lines.append("🔴 Action needed: Reduce credit utilization and clear overdue payments immediately.")
    elif risk == "Medium":
        lines.append("🟡 Suggestion: Build savings and reduce outstanding balances to improve your score.")
    else:
        lines.append("🟢 Great job! Maintain your current financial habits to stay in the healthy zone.")
    return " ".join(lines)


def _explain_ta(score: float, risk: str, factors: List[Tuple]) -> str:
    """Tamil explanation of the wellness score."""
    risk_ta = {"Low": "குறைந்த அபாயம்", "Medium": "நடுத்தர அபாயம்", "High": "அதிக அபாயம்"}
    lines = [
        f"உங்கள் நிதி ஆரோக்கிய மதிப்பெண்: {score:.0f}/100 — {risk_ta.get(risk, risk)}."
    ]
    neg_features = [f for f, v, d in factors if d == "negative"][:2]
    label_ta = {
        "credit_utilization": "கடன் பயன்பாட்டு விகிதம்",
        "savings_ratio": "சேமிப்பு விகிதம்",
        "delinquency_risk": "தள்ளாட்ட அபாயம்",
        "payment_consistency": "கட்டண நிலை",
        "emi_to_income_ratio": "EMI-வருமான விகிதம்",
        "missed_payments": "தவறவிட்ட கட்டணங்கள்",
        "max_delay_months": "அதிகபட்ச தாமத மாதங்கள்",
        "avg_bill_amount": "சராசரி மாதாந்திர பில்",
        "avg_payment": "சராசரி கட்டணம்",
        "credit_limit": "கடன் வரம்பு",
        "age": "வயது சுயவிவரம்",
        "estimated_income": "மதிப்பிடப்பட்ட வருமானம்",
    }
    if neg_features:
        concerns_ta = ", ".join(label_ta.get(f, f) for f in neg_features)
        lines.append(f"⚠️  மேம்படுத்த வேண்டியவை: {concerns_ta}.")
    if risk == "High":
        lines.append("🔴 உடனடி நடவடிக்கை: கடன் பயன்பாட்டை குறைத்து, நிலுவை கட்டணங்களை செலுத்துங்கள்.")
    elif risk == "Medium":
        lines.append("🟡 பரிந்துரை: சேமிப்பை அதிகரித்து, கடன் இருப்பை குறையுங்கள்.")
    else:
        lines.append("🟢 சிறப்பு! உங்கள் தற்போதைய நிதி பழக்கங்களை தொடருங்கள்.")
    return " ".join(lines)
