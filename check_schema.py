
import sqlite3
from pathlib import Path

db_path = Path("backend/finwell.db")
if not db_path.exists():
    # Try alternate path
    db_path = Path("finwell.db")

if not db_path.exists():
    print(f"Database not found at {db_path}")
else:
    conn = sqlite3.connect(str(db_path))
    cursor = conn.cursor()
    cursor.execute("PRAGMA table_info(customer_profiles)")
    columns = [row[1] for row in cursor.fetchall()]
    print("Columns in customer_profiles:", columns)
    
    expected = [
        "monthly_fixed_expenses", "monthly_variable_expenses", "essential_expenses",
        "job_stability", "dependents_count", "family_data", "city_type",
        "existing_health_cover", "existing_term_cover", "risk_tolerance",
        "investment_horizon", "current_portfolio_value", "tax_regime",
        "current_80c_amount", "hra_eligibility", "nps_contribution",
        "food_spending_change", "weekend_spike_pct", "subscription_count"
    ]
    
    missing = [c for c in expected if c not in columns]
    if missing:
        print("\n!!! MISSING COLUMNS !!!")
        print(missing)
    else:
        print("\nAll expected columns found.")
    conn.close()
