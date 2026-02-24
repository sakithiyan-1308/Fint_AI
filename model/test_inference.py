"""
Fint AI Inference Tester
Validates the ML pipeline (XGBoost + SHAP) against demo data from database.db.
"""
import sys
import os
import random
from pathlib import Path

# Setup paths to allow imports from root
ROOT = Path(__file__).parent.parent
sys.path.insert(0, str(ROOT))

try:
    from backend.database import SessionLocal
    from backend.models import CustomerProfile, User
    from model.predict import predict_wellness
except ImportError as e:
    print(f"❌ Import error: {e}")
    print("Ensure you are running this from the project root.")
    sys.exit(1)

def _profile_to_features(p: CustomerProfile) -> dict:
    """Helper to match assess_router.py transformation logic"""
    income = max(p.monthly_income, 1)
    limit  = max(p.credit_limit, 1)
    savings_ratio = min(p.monthly_savings / income, 1.0)
    credit_util   = min(p.credit_used / limit, 1.0)
    emi_ratio      = min(p.loan_emi / income, 1.0)
    return {
        "credit_utilization": round(credit_util, 4),
        "savings_ratio":      round(savings_ratio, 4),
        "delinquency_risk":   round(p.delinquency_risk, 4),
        "emi_to_income_ratio": round(emi_ratio, 4),
        "missed_payments":    p.missed_payments,
        "payment_consistency": max(0.0, round(1 - p.delinquency_risk, 4)),
        "max_delay_months":   int(p.missed_payments * 1.5),
        "avg_bill_amount":    round(p.credit_used / 6, 2),
        "avg_payment":        round(p.monthly_savings * 0.8, 2),
        "credit_limit":       p.credit_limit,
        "estimated_income":   p.monthly_income,
        "age":                p.age,
    }

def run_test_suite(identifier: str = None, num_samples: int = 3):
    print("🚀 Fint AI ML Inference Test Suite")
    print("-" * 40)
    
    db = SessionLocal()
    try:
        if identifier:
            print(f"🔍 Searching for identifier: {identifier}")
            q = db.query(User, CustomerProfile).join(CustomerProfile)
            if "@" in identifier:
                customers = q.filter(User.email == identifier).all()
            else:
                customers = q.filter(CustomerProfile.pan_number == identifier.upper()).all()
            
            if not customers:
                print(f"❌ No customer found for '{identifier}'")
                return
            samples = customers
        else:
            # Get random customers
            customers = db.query(User, CustomerProfile).join(CustomerProfile).all()
            if not customers:
                print("❌ No demo data found. Run backend/database.py first.")
                return
            samples = random.sample(customers, min(len(customers), num_samples))
        
        for i, (user, profile) in enumerate(samples):
            print(f"\n{i+1}. CUSTOMER: {user.full_name} | {user.email}")
            print(f"   ├─ Stored in DB : Score {profile.wellness_score}, Tier {profile.risk_tier}")
            
            # 1. Transform
            features = _profile_to_features(profile)
            
            # 2. Predict
            try:
                res = predict_wellness(features)
                print(f"   ├─ ML Predicted : Score {res['wellness_score']}, Tier {res['risk_tier']}")
                
                print(f"   ├─ SHAP Drivers (Impact on Score):")
                for feat, impact, direction in res['top_factors'][:4]:
                    symbol = "🟢 +" if direction == "positive" else "🔴 -"
                    print(f"   │  {symbol} {impact:+.4f} | {feat}")
                
                print(f"   └─ AI Narrative:")
                print(f"      {res['explanation_en']}")
            except Exception as e:
                print(f"   └─ ❌ Prediction failed: {e}")
                
        print("-" * 40)
        print("✅ Testing complete.")
        
    finally:
        db.close()

def run_manual_test():
    """Interactive mode for manual data entry"""
    print("\n📝 Manual Inference Mode")
    print("Enter values to test the ML model's accuracy:")
    try:
        income = float(input("Monthly Income (e.g. 50000): ") or 50000)
        limit  = float(input("Credit Limit   (e.g. 100000): ") or 100000)
        used   = float(input("Credit Used    (e.g. 25000): ") or 25000)
        savings = float(input("Monthly Savings(e.g. 10000): ") or 10000)
        emi    = float(input("Monthly EMI    (e.g. 5000): ") or 5000)
        missed = int(input("Missed Payments (0-6): ") or 0)
        risk   = float(input("Delinquency Risk (0.0-1.0): ") or 0.1)
        age    = int(input("Customer Age (e.g. 30): ") or 30)
        
        features = {
            "credit_utilization": round(min(used / limit, 1.0), 4),
            "savings_ratio":      round(min(savings / income, 1.0), 4),
            "delinquency_risk":   round(risk, 4),
            "emi_to_income_ratio": round(min(emi / income, 1.0), 4),
            "missed_payments":    missed,
            "payment_consistency": max(0.0, round(1 - risk, 4)),
            "max_delay_months":   int(missed * 1.5),
            "avg_bill_amount":    round(used / 6, 2),
            "avg_payment":        round(savings * 0.8, 2),
            "credit_limit":       limit,
            "estimated_income":   income,
            "age":                age,
        }
        
        print("\n" + "="*40)
        res = predict_wellness(features)
        print(f"🔮 PREDICTION RESULT:")
        print(f"   Score : {res['wellness_score']}/100")
        print(f"   Tier  : {res['risk_tier']}")
        print("\n🔍 KEY DRIVERS (SHAP):")
        for feat, impact, direction in res['top_factors'][:4]:
            symbol = "🟢 +" if direction == "positive" else "🔴 -"
            print(f"   {symbol} {impact:+.4f} | {feat}")
        
        print("\n📝 AI EXPLANATION:")
        print(f"   {res['explanation_en']}")
        print("="*40)
        
    except ValueError as e:
        print(f"❌ Invalid numeric input: {e}")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else None
    if arg == "manual":
        run_manual_test()
    elif arg and arg.isdigit():
        run_test_suite(num_samples=int(arg))
    elif arg:
        run_test_suite(identifier=arg)
    else:
        run_test_suite()
