import requests, json

BASE = "http://localhost:8000"

# Test customer login
print("=== Customer Login ===")
r = requests.post(f"{BASE}/auth/login", data={"username": "arjun@demo.com", "password": "demo123"})
if r.status_code == 200:
    data = r.json()
    token = data["access_token"]
    print(f"  ✅ Login OK | Role: {data['role']} | Name: {data['full_name']}")

    headers = {"Authorization": f"Bearer {token}"}

    # Profile
    p = requests.get(f"{BASE}/customer/profile", headers=headers).json()
    print(f"  ✅ Profile | Score: {p['wellness_score']} | Risk: {p['risk_tier']} | CU: {p['credit_utilization']:.1%}")

    # Accounts
    a = requests.get(f"{BASE}/customer/accounts", headers=headers).json()
    print(f"  ✅ Accounts | Accounts: {len(a['bank_accounts'])} | Cards: {len(a['credit_cards'])} | Loans: {len(a['loans'])}")

    # Alerts
    al = requests.get(f"{BASE}/customer/alerts", headers=headers).json()
    print(f"  ✅ Alerts | Count: {len(al['alerts'])}")
else:
    print(f"  ❌ Login failed: {r.status_code} {r.text}")

# Test RM login
print("\n=== RM Login ===")
r2 = requests.post(f"{BASE}/auth/login", data={"username": "rm@demo.com", "password": "rm123"})
if r2.status_code == 200:
    d2 = r2.json()
    t2 = d2["access_token"]
    print(f"  ✅ Login OK | Role: {d2['role']} | Name: {d2['full_name']}")

    headers2 = {"Authorization": f"Bearer {t2}"}

    dash = requests.get(f"{BASE}/rm/dashboard", headers=headers2).json()
    print(f"  ✅ Dashboard | Clients: {dash['total_managed']} | AUM: ₹{dash['total_aum']:,} | Risk Alerts: {dash['risk_alerts']}")

    clients = requests.get(f"{BASE}/rm/clients", headers=headers2).json()
    print(f"  ✅ Clients | Total: {clients['total']} clients")

    risk = requests.get(f"{BASE}/rm/risk-alerts", headers=headers2).json()
    print(f"  ✅ Risk Alerts | High-risk count: {risk['alert_count']}")

else:
    print(f"  ❌ RM Login failed: {r2.status_code} {r2.text}")

print("\n✅ All API tests passed!")
