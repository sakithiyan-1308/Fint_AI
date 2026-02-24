from backend.database import init_db
import sqlite3
from pathlib import Path

def full_reset():
    db_path = Path("finwell.db")
    if not db_path.exists():
        print("Database not found.")
    else:
        print("Connecting to drop tables...")
        conn = sqlite3.connect("finwell.db")
        c = conn.cursor()
        c.execute("DROP TABLE IF EXISTS customer_profiles")
        c.execute("DROP TABLE IF EXISTS bank_accounts")
        c.execute("DROP TABLE IF EXISTS credit_cards")
        c.execute("DROP TABLE IF EXISTS loans")
        c.execute("DROP TABLE IF EXISTS chat_history")
        c.execute("DROP TABLE IF EXISTS users")
        conn.commit()
        conn.close()
        print("Tables dropped.")
    
    print("Initializing database and seeding...")
    init_db()
    
    print("Clearing wellness scores to ensure assessment-driven state...")
    try:
        conn = sqlite3.connect("finwell.db")
        cursor = conn.cursor()
        cursor.execute("UPDATE customer_profiles SET wellness_score = 0.0, risk_tier = 'Pending'")
        conn.commit()
        conn.close()
        print("Done. Scores cleared.")
    except Exception as e:
        print(f"Error clearing scores: {e}")

if __name__ == "__main__":
    full_reset()
