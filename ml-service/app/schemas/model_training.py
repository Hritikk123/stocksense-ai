
from pydantic import BaseModel, Field


class ModelTrainingRequest(BaseModel):
    symbol: str = Field(min_length=1, max_length=15)
    records: list[dict] = Field(min_length=20)
