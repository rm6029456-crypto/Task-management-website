import mysql.connector
from mysql.connector import Error
import os
from dotenv import load_dotenv

load_dotenv()

def create_database():
    try:
        # Connect to MySQL server
        connection = mysql.connector.connect(
            host=os.getenv('DB_HOST', 'localhost'),
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD', '')
        )
        
        if connection.is_connected():
            cursor = connection.cursor()
            
            # Read schema file
            with open('database/schema.sql', 'r') as file:
                schema_sql = file.read()
            
            # Execute SQL commands
            for statement in schema_sql.split(';'):
                if statement.strip():
                    cursor.execute(statement)
            
            print("Database created successfully!")
            
            # Insert sample data
            with open('database/sample_data.sql', 'r') as file:
                sample_sql = file.read()
            
            for statement in sample_sql.split(';'):
                if statement.strip():
                    cursor.execute(statement)
            
            print("Sample data inserted successfully!")
            
            cursor.close()
            connection.close()
            
    except Error as e:
        print(f"Error: {e}")
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()

if __name__ == "__main__":
    create_database()