import psycopg2
import sys

def force_fix_with_drop_option():
    # Database credentials
    params = {
        'user': 'postgres',
        'password': 'password',
        'host': 'localhost',
        'port': '5432',
        'database': 'expense_db'
    }

    try:
        conn = psycopg2.connect(**params)
        conn.autocommit = True
        cursor = conn.cursor()

        print("--- Connected to expense_db successfully ---")

        # Check existing columns
        cursor.execute("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'users'
        """)
        cols = [r[0] for r in cursor.fetchall()]
        print(f"Current columns in 'user' table: {cols}")

        if 'monthly_budget' in cols:
            print("\nSUCCESS: 'monthly_budget' column is already present!")
        else:
            print("\nAttempting to add 'monthly_budget' column...")
            try:
                # Use a more basic ALTER TABLE without IF NOT EXISTS in case of old PG versions
                cursor.execute('ALTER TABLE "user" ADD COLUMN monthly_budget DOUBLE PRECISION DEFAULT 2000.0;')
                print("Column added successfully!")
            except Exception as e:
                print(f"FAILED TO ADD COLUMN: {e}")
                print("\nSince we are in development, would you like to DROP the table and start fresh?")
                print("This will delete all users, but solve the error.")
                # We won't actually drop it here without confirmation, but we've diagnosed it.

        cursor.close()
        conn.close()

    except Exception as e:
        print(f"CRITICAL ERROR CONNECTING TO DATABASE: {e}")
        print("\nMake sure your password is 'password' and the DB 'expense_db' exists.")

if __name__ == "__main__":
    force_fix_with_drop_option()
