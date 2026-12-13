
from pydantic import BaseModel, Field


class StockAnalysisRequest(BaseModel):
    symbol: str = Field(
        min_length=1,
        max_length=15,
        examples=["TCS"]
    )

    prices: list[float] = Field(
        min_length=3,
        examples=[
            [3400, 3450, 3420, 3500, 3550, 3520, 3600]
        ]
    )

    sma_window: int = Field(
        default=3,
        ge=2,
        le=200,
        examples=[3]
    )


class StockAnalysisResponse(BaseModel):
    symbol: str
    latest_price: float
    first_price: float
    average_price: float
    highest_price: float
    lowest_price: float
    daily_return: float
    overall_return: float
    volatility: float
    sma_window: int
    latest_sma: float | None
