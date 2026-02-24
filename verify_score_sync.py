import requests
import json

BASE_URL = "http://localhost:8000"
TOKEN = None

def login():
    global TOKEN
    res = requests.post(f"{BASE_URL}/auth/login", data={"username": "arjun@demo.com", "password": "demo123"})
    if res.status_code == 200:
        TOKEN = res.json()["access_token"]
        return True
    return False

def get_headers():
    return {"Authorization": f"Bearer {TOKEN}"}

def test_sync():
    if not login():
        print("Login failed")
        return

    # 1. Assessment Lookup
    print("\nStep 1: Assessment Lookup")
    res = requests.post(f"{BASE_URL}/assess/lookup", 
                        json={"identifier": "AABPM1234A", "type": "pan"},
                        headers=get_headers())
    assess_score = res.json()["result"]["wellness_score"]
    print(f"Assessment Score: {assess_score}")

    # 2. Dashboard Profile
    print("\nStep 2: Dashboard Profile")
    res = requests.get(f"{BASE_URL}/customer/profile", headers=get_headers())
    dash_score = res.json()["wellness_score"]
    print(f"Dashboard Score: {dash_score}")

    if assess_score == dash_score:
        print("SUCCESS: Scores match!")
    else:
        print(f"FAILURE: Scores mismatch! {assess_score} vs {dash_score}")

    # 3. Update Profile
    print("\nStep 3: Update Profile (Increasing savings)")
    res = requests.patch(f"{BASE_URL}/customer/profile",
                         json={"monthly_savings": 15000},
                         headers=get_headers())
    new_score_resp = res.json()["wellness_score"]
    print(f"Update response Score: {new_score_resp}")

    # 4. Verify Dashboard again
    print("\nStep 4: Verify Dashboard again")
    res = requests.get(f"{BASE_URL}/customer/profile", headers=get_headers())
    final_score = res.json()["wellness_score"]
    print(f"Final Dashboard Score: {final_score}")

    if new_score_resp == final_score:
        print("SUCCESS: Updated scores match!")
    else:
        print(f"FAILURE: Updated scores mismatch! {new_score_resp} vs {final_score}")

if __name__ == "__main__":
    test_sync()
