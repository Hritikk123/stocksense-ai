
from fastapi import APIRouter, HTTPException

from app.schemas.model_training import ModelTrainingRequest
from app.ml.stock_prediction_model import train_stock_model

router = APIRouter()


@router.post("/stocks/train")
def train_stock_prediction_model(request: ModelTrainingRequest):
    try:
        result = train_stock_model(
            dataset_records=request.records,
            symbol=request.symbol,
        )

        return {
            "status": "success",
            "message": "Stock prediction model trained successfully",
            "data": result,
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error
