import os
from pathlib import Path
import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv(Path(__file__).resolve().parents[1] / '.env')

def get_db_connection():
    with psycopg.connect(host=os.getenv('DB_HOST','127.0.0.1'),
        port=os.getenv('DB_PORT','5432'), dbname=os.getenv('DB_NAME','alumni_cucei_dev'),
        user=os.getenv('DB_USER','postgres'), password=os.getenv('DB_PASSWORD',''),
        row_factory=dict_row, connect_timeout=5) as conn:
        try:
            yield conn
        finally:
            conn.rollback()

def get_mongo():
    with MongoClient(os.getenv('MONGO_URI','mongodb://127.0.0.1:27017'),serverSelectionTimeoutMS=5000) as client:
        yield client[os.getenv('MONGO_DB','alumni_db')]
