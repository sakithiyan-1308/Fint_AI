"""
Risk Detector — rule-based risk classification and opportunity detection.
"""

from typing import List, Dict, Any


def detect_risks(customer: Dict[str, Any]) -> List[Dict[str, str]]:
    """
    Apply rule-based risk detection to a customer profile.
    Returns a list of risk/opportunity alerts.
    """
    alerts = []
    cu = customer.get("credit_utilization", 0)
    sr = customer.get("savings_ratio", 0)
    dr = customer.get("delinquency_risk", 0)
    missed = customer.get("missed_payments", 0)
    emi_ratio = customer.get("emi_to_income_ratio", 0)
    score = customer.get("wellness_score", 50)
    max_delay = customer.get("max_delay_months", 0)

    # ── High Risk Rules ────────────────────────────────────────────────────
    if cu > 0.85:
        alerts.append({
            "type": "danger",
            "icon": "🔴",
            "title": "Critical: Credit Utilization Overloaded",
            "message": f"Credit usage is at {cu*100:.0f}% of limit. Aim for below 30% to protect your score.",
            "action": "Pay down credit card balance by at least ₹" + f"{int(cu * customer.get('credit_limit', 50000) * 0.55):,}",
        })
    elif cu > 0.60:
        alerts.append({
            "type": "warning",
            "icon": "🟡",
            "title": "High Credit Utilization",
            "message": f"Credit usage at {cu*100:.0f}%. Try to keep it under 30%.",
            "action": "Reduce credit card spend or request a limit increase.",
        })

    if missed > 2 or max_delay > 3:
        alerts.append({
            "type": "danger",
            "icon": "🔴",
            "title": "Missed Payment History Detected",
            "message": f"{int(missed)} missed payments and up to {int(max_delay)}-month delays recorded.",
            "action": "Set up auto-pay for minimum dues. Contact bank for restructuring if needed.",
        })

    if dr > 0.7:
        alerts.append({
            "type": "danger",
            "icon": "🔴",
            "title": "High Delinquency Risk",
            "message": "Delinquency probability is high. Immediate remediation needed.",
            "action": "Speak with a Relationship Manager to restructure outstanding dues.",
        })

    if emi_ratio > 0.50:
        alerts.append({
            "type": "warning",
            "icon": "🟡",
            "title": "EMI Burden Too High",
            "message": f"EMI-to-income ratio is {emi_ratio*100:.0f}%. Recommended max is 40%.",
            "action": "Avoid new loans. Consider loan consolidation or extended tenure.",
        })

    # ── Opportunity Rules ─────────────────────────────────────────────────
    if sr < 0.05 and score > 50:
        alerts.append({
            "type": "opportunity",
            "icon": "💡",
            "title": "Savings Growth Opportunity",
            "message": "Your savings rate is very low. Starting a fixed deposit (FD) could yield 7–8% p.a.",
            "action": "Open a recurring deposit starting from ₹500/month.",
        })

    if score > 70 and cu < 0.3 and dr < 0.2:
        alerts.append({
            "type": "opportunity",
            "icon": "🌟",
            "title": "Pre-approved for Premium Products",
            "message": "Excellent financial health! You qualify for premium credit cards and home loan offers.",
            "action": "Speak with your RM about pre-approved offers.",
        })

    if sr > 0.20 and score > 60:
        alerts.append({
            "type": "opportunity",
            "icon": "📈",
            "title": "Investment Opportunity",
            "message": "High savings ratio detected. Consider mutual funds for better returns.",
            "action": "Explore SIP investments starting ₹1,000/month with your bank's fund partner.",
        })

    if not alerts:
        alerts.append({
            "type": "info",
            "icon": "ℹ️",
            "title": "Financial Health Stable",
            "message": "No immediate risks detected. Keep maintaining your financial habits.",
            "action": "Review your financial plan quarterly.",
        })

    return alerts


def get_priority_tier(score: float, dr: float, cu: float) -> str:
    """RM dashboard priority classification."""
    if score < 40 or dr > 0.7 or cu > 0.9:
        return "P1 - Critical"
    elif score < 55 or dr > 0.5:
        return "P2 - High Risk"
    elif score > 75 and dr < 0.2:
        return "Opportunity"
    else:
        return "P3 - Monitor"
