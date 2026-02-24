
import sys
from pathlib import Path

# Setup paths
ROOT = Path(__file__).parent
sys.path.insert(0, str(ROOT))

from fastapi.testclient import TestClient
from backend.main import app
from backend.database import SessionLocal
from backend.models import User
from backend.auth import create_access_token

client = TestClient(app)

def verify_tools():
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == "arjun@demo.com").first()
        if not user:
            print("User arjun@demo.com not found.")
            return

        token = create_access_token(data={"sub": user.email})
        headers = {"Authorization": f"Bearer {token}"}
        
        routes = [
            "/tools/emergency-fund",
            "/tools/health-insurance",
            "/tools/term-insurance",
            "/tools/debt-optimizer",
            "/tools/investment-planner",
            "/tools/tax-optimizer",
            "/tools/life-goals",
            "/tools/behavior-insights",
            "/tools/financial-journey",
            "/tools/weekly-report",
            "/tools/ai-forecast"
        ]

        for route in routes:
            print(f"Testing {route}...")
            response = client.get(route, headers=headers)
            print(f"Status: {response.status_code}")
            if response.status_code != 200:
                print(f"ERROR: {response.text}")
            else:
                data = response.json()
                if route == "/tools/investment-planner":
                    if "stages" not in data:
                        print("MISSING: 'stages' in investment-planner")
                elif route == "/tools/tax-optimizer":
                    if "section_80d" not in data:
                        print("MISSING: 'section_80d' in tax-optimizer")
                elif route == "/tools/behavior-insights":
                    if "spending_ratio" not in data:
                        print("MISSING: 'spending_ratio' in behavior-insights")
                print("SUCCESS")

    except Exception as e:
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    verify_tools()
