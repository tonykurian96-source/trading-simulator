import pymysql
import os
from dotenv import load_dotenv

load_dotenv('backend/.env')

db_host = os.getenv('DB_HOST', 'localhost')
db_user = os.getenv('DB_USER', 'root')
db_pass = os.getenv('DB_PASSWORD', '')

try:
    conn = pymysql.connect(host=db_host, user=db_user, password=db_pass)
    cursor = conn.cursor()
    cursor.execute("CREATE DATABASE IF NOT EXISTS trading_simulator")
    print("Database 'trading_simulator' created or already exists.")
    conn.close()
except Exception as e:
    print(f"Error creating database: {e}")
