
import sqlite3
conn = sqlite3.connect('finwell.db')
c = conn.cursor()
c.execute('PRAGMA table_info(customer_profiles)')
cols = [r[1] for r in c.fetchall()]
print(f"Columns: {len(cols)}")
c.execute('SELECT email FROM users WHERE email="arjun@demo.com"')
user = c.fetchone()
print(f"User found: {user[0] if user else 'No'}")
conn.close()
