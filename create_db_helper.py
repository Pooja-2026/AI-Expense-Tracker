import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

def create_database():
    # Connection parameters - matching what we used in app.py
    user = 'postgres'
    password = 'password'
    host = 'localhost'
    port = '5432'
    dbname = 'expense_db'

    try:
        # Connect to the default 'postgres' database first
        conn = psycopg2.connect(
            user=user,
            password=password,
            host=host,
            port=port,
            database='postgres'
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()

        # Check if database exists
        cursor.execute(f"SELECT 1 FROM pg_catalog.pg_database WHERE datname = '{dbname}'")
        exists = cursor.fetchone()
        
        if not exists:
            print(f"Creating database '{dbname}'...")
            cursor.execute(f'CREATE DATABASE {dbname}')
            print(f"Database '{dbname}' created successfully!")
        else:
            print(f"Database '{dbname}' already exists.")

        cursor.close()
        conn.close()

    except Exception as e:
        print(f"Error: {e}")
        print("\nMake sure your PostgreSQL server is running and the password is correct.")

if __name__ == "__main__":
    create_database()
