import psycopg2
from psycopg2 import sql

def deep_reset():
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

        print("--- DEEP RESET STARTED ---")
        
        # 1. Drop everything
        print("Dropping all existing tables...")
        cursor.execute('DROP TABLE IF EXISTS "goal" CASCADE;')
        cursor.execute('DROP TABLE IF EXISTS "expense" CASCADE;')
        cursor.execute('DROP TABLE IF EXISTS "user" CASCADE;')

        # 2. Create tables manually to be 100% sure of the schema
        print("Creating 'user' table...")
        cursor.execute("""
            CREATE TABLE "user" (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(120) UNIQUE NOT NULL,
                password VARCHAR(200) NOT NULL,
                monthly_budget DOUBLE PRECISION DEFAULT 2000.0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """)

        print("Creating 'expense' table...")
        cursor.execute("""
            CREATE TABLE expense (
                id SERIAL PRIMARY KEY,
                description VARCHAR(200) NOT NULL,
                amount DOUBLE PRECISION NOT NULL,
                category VARCHAR(50) NOT NULL,
                date DATE NOT NULL,
                user_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
            );
        """)

        print("Creating 'goal' table...")
        cursor.execute("""
            CREATE TABLE goal (
                id SERIAL PRIMARY KEY,
                title VARCHAR(100) NOT NULL,
                target_amount DOUBLE PRECISION NOT NULL,
                current_amount DOUBLE PRECISION DEFAULT 0.0,
                deadline DATE,
                user_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
            );
        """)

        print("\n--- VERIFICATION ---")
        cursor.execute("SELECT column_name FROM information_schema.columns WHERE table_name='user'")
        cols = [r[0] for r in cursor.fetchall()]
        print(f"Verified columns in 'user': {cols}")
        
        if 'monthly_budget' in cols:
            print("\nSUCCESS! Everything is reset and created fresh.")
        else:
            print("\nSomething went wrong. Column is still missing.")

        cursor.close()
        conn.close()

    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    confirm = input("This will DELETE ALL DATA permanently. Type 'yes' to proceed: ")
    if confirm.lower() == 'yes':
        deep_reset()
    else:
        print("Reset cancelled.")
