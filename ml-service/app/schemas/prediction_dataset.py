
from pydantic import BaseModel, Field


class HistoricalStockRecord(BaseModel):
    date: str
    open: float = Field(gt=0)
    high: float = Field(gt=0)
    low: float = Field(gt=0)
    close: float = Field(gt=0)
    volume: float = Field(ge=0)


class PredictionDatasetRequest(BaseModel):
    symbol: str = Field(min_length=1, max_length=15)
    historical_data: list[HistoricalStockRecord] = Field(min_length=7)
