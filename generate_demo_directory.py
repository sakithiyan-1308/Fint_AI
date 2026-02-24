import sqlite3
import os

def dump_detailed_demo_data():
    conn = sqlite3.connect('finwell.db')
    conn.row_factory = sqlite3.Row
    c = conn.cursor()

    c.execute("""
        SELECT 
            u.full_name, u.email, u.role,
            p.pan_number, p.monthly_income, p.monthly_savings, p.age,
            p.credit_limit, p.credit_used, p.loan_emi, p.delinquency_risk
        FROM users u 
        JOIN customer_profiles p ON u.id = p.user_id 
        WHERE u.role = 'customer'
    """)
    profiles = c.fetchall()

    with open("DEMO_DATA_DIRECTORY.md", "w", encoding="utf-8") as f:
        f.write("# 🏦 Fint AI - Complete Demo Data Directory\n\n")
        f.write("This directory contains all financial data points for the seeded demo customers. Use these credentials to test the platform.\n\n")
        
        for p in profiles:
            f.write(f"## 👤 {p['full_name']} ({p['email']})\n")
            f.write(f"- **PAN (Assessment ID)**: `{p['pan_number']}`\n")
            f.write(f"- **Monthly Income**: ₹{p['monthly_income']:,}\n")
            f.write(f"- **Monthly Savings**: ₹{p['monthly_savings']:,} ({round(p['monthly_savings']/max(p['monthly_income'],1)*100, 1)}%)\n")
            f.write(f"- **Age**: {int(p['age'])}\n")
            f.write(f"- **Risk Level (Initial)**: {p['delinquency_risk']*100}% Delinquency Risk\n\n")

            # Accounts
            c.execute("SELECT id FROM users WHERE email = ?", (p["email"],))
            user_id = c.fetchone()["id"]

            f.write("### 🏦 Bank Accounts\n")
            c.execute("SELECT * FROM bank_accounts WHERE user_id = ?", (user_id,))
            accs = c.fetchall()
            if accs:
                f.write("| Bank | Account Number | Type | Balance |\n")
                f.write("| :--- | :--- | :--- | :--- |\n")
                for a in accs:
                    f.write(f"| {a['bank_name']} | {a['account_number']} | {a['account_type']} | ₹{a['balance']:,} |\n")
            else:
                f.write("*No bank accounts linked (Derived from profile data).*\n")
            f.write("\n")

            f.write("### 💳 Credit Cards\n")
            c.execute("SELECT * FROM credit_cards WHERE user_id = ?", (user_id,))
            cards = c.fetchall()
            if cards:
                f.write("| Card Name | Last 4 | Available Limit | Balance Due |\n")
                f.write("| :--- | :--- | :--- | :--- |\n")
                for card in cards:
                    f.write(f"| {card['card_name']} | {card['last4']} | ₹{card['available_limit']:,} | ₹{card['balance_due']:,} |\n")
            else:
                f.write(f"| Shared Credit Profile | - | ₹{p['credit_limit']:,} | ₹{p['credit_used']:,} |\n")
            f.write("\n")

            f.write("### 🏠 Loans & Obligations\n")
            c.execute("SELECT * FROM loans WHERE user_id = ?", (user_id,))
            loans = c.fetchall()
            if loans:
                f.write("| Type | Institution | Outstanding | Monthly EMI |\n")
                f.write("| :--- | :--- | :--- | :--- |\n")
                for l in loans:
                    f.write(f"| {l['loan_type']} | {l['institution']} | ₹{l['outstanding_balance']:,} | ₹{l['emi_amount']:,} |\n")
            else:
                f.write(f"| Monthly Obligations | - | - | ₹{p['loan_emi']:,} |\n")
            
            f.write("\n---\n\n")

    conn.close()
    print("✅ Detailed demo data directory generated: DEMO_DATA_DIRECTORY.md")

if __name__ == "__main__":
    dump_detailed_demo_data()
