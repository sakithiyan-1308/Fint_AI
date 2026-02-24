import sqlite3
from pathlib import Path

# Path to the database (root directory)
DB_PATH = Path("finwell.db")

def clear_scores():
    if not DB_PATH.exists():
        print(f"Database not found at {DB_PATH}")
        return

    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Update CustomerProfile table to reset wellness_score and risk_tier
        cursor.execute("UPDATE customer_profiles SET wellness_score = 0.0, risk_tier = 'Pending'")
        
        rows_affected = cursor.rowcount
        conn.commit()
        conn.close()
        
        print(f"Successfully cleared scores for {rows_affected} profiles.")
    except Exception as e:
        print(f"Error clearing scores: {e}")

if __name__ == "__main__":
    clear_scores()
