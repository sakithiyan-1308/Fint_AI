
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

def diagnose():
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == "arjun@demo.com").first()
        if not user:
            print("User arjun@demo.com not found. Seeding error?")
            return

        print(f"Testing /customer/profile for: {user.email}")
        token = create_access_token(data={"sub": user.email})
        response = client.get("/customer/profile", headers={"Authorization": f"Bearer {token}"})
        
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            print("SUCCESS: Profile fetched correctly.")
        else:
            print(f"ERROR: {response.text}")

        print("Testing /assess/lookup...")
        response = client.post("/assess/lookup", 
                               headers={"Authorization": f"Bearer {token}"},
                               json={"identifier": "AABPM1234A", "type": "pan"})
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            print("SUCCESS: Lookup succeeded.")
        else:
            print(f"ERROR: {response.text}")
            
    except Exception as e:
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    diagnose()
