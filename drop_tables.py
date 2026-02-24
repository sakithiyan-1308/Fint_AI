
import sqlite3
from pathlib import Path

db_path = Path("finwell.db")
if not db_path.exists():
    print("Database not found.")
else:
    conn = sqlite3.connect(str(db_path))
    cursor = conn.cursor()
    try:
        print("Dropping customer_profiles table...")
        cursor.execute("DROP TABLE IF EXISTS customer_profiles")
        # Also drop other tables to be safe for re-seeding
        cursor.execute("DROP TABLE IF EXISTS bank_accounts")
        cursor.execute("DROP TABLE IF EXISTS credit_cards")
        cursor.execute("DROP TABLE IF EXISTS loans")
        cursor.execute("DROP TABLE IF EXISTS chat_history")
        cursor.execute("DROP TABLE IF EXISTS otp_verifications")
        cursor.execute("DROP TABLE IF EXISTS users")
        conn.commit()
        print("Done. All tables dropped for a clean re-seed.")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()
