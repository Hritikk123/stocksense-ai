from pydantic import BaseModel, Field

from app.schemas.prediction_dataset import HistoricalStockRecord


class StockPredictionRequest(BaseModel):
    symbol: str = Field(min_length=1, max_length=15)
    historical_data: list[HistoricalStockRecord] = Field(min_length=6)