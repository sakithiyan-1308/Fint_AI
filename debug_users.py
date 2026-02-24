import sqlite3
import json

def check_users():
    conn = sqlite3.connect('finwell.db')
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    
    users = ["priya.sharma@demo.com", "vikram.singh@demo.com", "arjun@demo.com"]
    
    with open("debug_log.txt", "w", encoding="utf-8") as f:
        for email in users:
            f.write(f"\n--- Checking User: {email} ---\n")
            c.execute("SELECT * FROM users WHERE email = ?", (email,))
            user = c.fetchone()
            if not user:
                f.write(f"User {email} not found.\n")
                continue
            
            user_id = user["id"]
            f.write(f"User ID: {user_id}, Name: {user['full_name']}\n")
            
            c.execute("SELECT * FROM customer_profiles WHERE user_id = ?", (user_id,))
            profile = c.fetchone()
            if profile:
                f.write(f"Profile: Score={profile['wellness_score']}, Tier={profile['risk_tier']}\n")
                f.write(f"Income={profile['monthly_income']}, Savings={profile['monthly_savings']}, Credit Used={profile['credit_used']}, EMI={profile['loan_emi']}\n")
                f.write(f"Credit Limit={profile['credit_limit']}, Age={profile['age']}\n")
            else:
                f.write("No profile found.\n")
                
            c.execute("SELECT COUNT(*) FROM bank_accounts WHERE user_id = ?", (user_id,))
            acc_count = c.fetchone()[0]
            f.write(f"Bank Accounts: {acc_count}\n")
        
    conn.close()

if __name__ == "__main__":
    check_users()
