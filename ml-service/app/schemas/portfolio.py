
from pydantic import BaseModel, Field


class PortfolioRequest(BaseModel):
    symbol: str = Field(
        min_length=1,
        max_length=15,
        examples=["TCS"]
    )

    price: float = Field(
        gt=0,
        examples=[3500]
    )

    quantity: int = Field(
        gt=0,
        examples=[5]
    )


class PortfolioAnalysisResponse(BaseModel):
    symbol: str
    investment_value: float
    quantity: int
    price: float
