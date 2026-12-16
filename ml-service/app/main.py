
from fastapi import FastAPI

from app.api import health, portfolio, stock_analysis
from app.config import APP_NAME, APP_ENV
from app.api import prediction_dataset
from app.api import model_training
from app.api import stock_prediction
from app.api import model_metrics


app = FastAPI(
    title=APP_NAME,
    description="Machine learning and stock analysis service",
    version="1.0.0"
)


app.include_router(health.router)
app.include_router(portfolio.router)
app.include_router(stock_analysis.router)
app.include_router(prediction_dataset.router)
app.include_router(model_training.router)
app.include_router(stock_prediction.router)
app.include_router(model_metrics.router)


@app.get("/")
def home():
    return {
        "message": "Welcome to StockSense AI ML Service",
        "environment": APP_ENV
    }
