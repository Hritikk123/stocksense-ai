
import os
from dotenv import load_dotenv

load_dotenv()


APP_NAME = os.getenv(
    "APP_NAME",
    "StockSense AI ML Service"
)

APP_ENV = os.getenv(
    "APP_ENV",
    "development"
)

APP_PORT = int(os.getenv("APP_PORT", "8000"))

BACKEND_URL = os.getenv(
    "BACKEND_URL",
    "http://localhost:3000"
)
