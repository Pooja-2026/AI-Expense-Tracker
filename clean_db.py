import psycopg2

def clean_database():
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

        print("--- Cleaning Database and Reconciling Tables ---")
        
        # Drop ALL tables to ensure no naming conflicts (user vs users etc)
        tables_to_drop = ["badge", "goal", "goals", "expense", "expenses", "user", "users"]
        
        for table in tables_to_drop:
            print(f"Dropping table if exists: {table}...")
            cursor.execute(f'DROP TABLE IF EXISTS "{table}" CASCADE;')
        
        print("\nSUCCESS: Database cleared!")
        print("NEXT STEP: Run 'python app.py' to recreate the tables with the correct schema.")

        cursor.close()
        conn.close()

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    confirm = input("This will DELETE ALL DATA from 'expense_db'. Are you sure? (y/n): ")
    if confirm.lower() == 'y':
        clean_database()
    else:
        print("Cleanup cancelled.")
