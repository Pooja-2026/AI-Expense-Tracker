import psycopg2

def reset_database():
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

        print("--- WARNING: Resetting Database ---")
        
        # Drop tables in correct order due to foreign keys
        print("Dropping old tables...")
        cursor.execute('DROP TABLE IF EXISTS "badges" CASCADE;')
        cursor.execute('DROP TABLE IF EXISTS "goals" CASCADE;')
        cursor.execute('DROP TABLE IF EXISTS "expenses" CASCADE;')
        cursor.execute('DROP TABLE IF EXISTS "users" CASCADE;')
        cursor.execute('DROP TABLE IF EXISTS "badge" CASCADE;')
        cursor.execute('DROP TABLE IF EXISTS "goal" CASCADE;')
        cursor.execute('DROP TABLE IF EXISTS "expense" CASCADE;')
        cursor.execute('DROP TABLE IF EXISTS "user" CASCADE;')
        
        print("Database cleared successfully!")
        print("\nNEXT STEP: Run 'python app.py' to recreate the tables automatically.")

        cursor.close()
        conn.close()

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    confirm = input("This will DELETE ALL USERS and all data. Are you sure? (y/n): ")
    if confirm.lower() == 'y':
        reset_database()
    else:
        print("Reset cancelled.")
