import requests

BASE_URL = "http://localhost:8000"

def check_vikram():
    # Login as Vikram
    res = requests.post(f"{BASE_URL}/auth/login", data={"username": "vikram.singh@demo.com", "password": "demo123"})
    if res.status_code != 200:
        print("Login failed")
        return
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # Get profile
    res = requests.get(f"{BASE_URL}/customer/profile", headers=headers)
    p = res.json()
    print(f"WELLNESS_SCORE: {p.get('wellness_score')}")
    print(f"RISK_TIER: {p.get('risk_tier')}")
    
    # Get accounts
    res = requests.get(f"{BASE_URL}/customer/accounts", headers=headers)
    a = res.json()
    print(f"TOTAL_BANK_BALANCE: {a.get('summary', {}).get('total_bank_balance')}")
    print(f"BANK_ACCOUNTS_COUNT: {len(a.get('bank_accounts', []))}")

if __name__ == "__main__":
    check_vikram()
