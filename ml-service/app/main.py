from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(
    title="StockSense AI ML Service",
    version="1.0.0"
)


class StockRequest(BaseModel):
    symbol: str = Field(min_length=1)
    price: float = Field(gt=0)
    quantity: int = Field(gt=0)


@app.get("/")
def home():
    return {
        "message": "StockSense AI ML Service is running"
    }


@app.post("/portfolio-analysis")
def portfolio_analysis(stock: StockRequest):

    investment_value = stock.price * stock.quantity

    return {
        "symbol": stock.symbol.upper(),
        "price": stock.price,
        "quantity": stock.quantity,
        "investment_value": investment_value
    }