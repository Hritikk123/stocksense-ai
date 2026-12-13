
from fastapi import FastAPI

from app.api import health, portfolio, stock_analysis
from app.config import APP_NAME, APP_ENV


app = FastAPI(
    title=APP_NAME,
    description="Machine learning and stock analysis service",
    version="1.0.0"
)


app.include_router(health.router)
app.include_router(portfolio.router)
app.include_router(stock_analysis.router)


@app.get("/")
def home():
    return {
        "message": "Welcome to StockSense AI ML Service",
        "environment": APP_ENV
    }
