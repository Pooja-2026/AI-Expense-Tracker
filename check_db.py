import psycopg2
import os

DB_USERNAME = 'postgres'
DB_PASSWORD = 'password'
DB_HOST = 'localhost'
DB_PORT = '5432'
DB_NAME = 'expense_db'

def check_db():
    try:
        print(f"Connecting to {DB_NAME} as {DB_USERNAME}...")
        conn = psycopg2.connect(
            user=DB_USERNAME,
            password=DB_PASSWORD,
            host=DB_HOST,
            port=DB_PORT,
            database=DB_NAME
        )
        cursor = conn.cursor()
        print("Connection successful!")
        
        cursor.execute("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'")
        tables = [t[0] for t in cursor.fetchall()]
        print(f"Tables found: {tables}")
        
        target_tables = ['users', 'expenses', 'goals', 'badges']
        for table in target_tables:
            if table in tables:
                cursor.execute(f'SELECT COUNT(*) FROM "{table}"')
                count = cursor.fetchone()[0]
                print(f"Table '{table}': {count} rows")
                
                cursor.execute(f"SELECT column_name FROM information_schema.columns WHERE table_name = '{table}'")
                cols = [c[0] for c in cursor.fetchall()]
                print(f"  Columns: {cols}")
                
                if count > 0:
                    cursor.execute(f'SELECT * FROM "{table}" LIMIT 3')
                    rows = cursor.fetchall()
                    for row in rows:
                        print(f"  Row: {row}")
            else:
                print(f"Table '{table}' not found!")
            print("-" * 30)

        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    check_db()
