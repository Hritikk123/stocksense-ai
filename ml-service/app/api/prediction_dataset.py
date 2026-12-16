
from fastapi import APIRouter, HTTPException

from app.schemas.prediction_dataset import PredictionDatasetRequest
from app.services.prediction_dataset_service import (
    prepare_prediction_dataset,
)

router = APIRouter()


@router.post("/stocks/prediction-dataset")
def create_prediction_dataset(request: PredictionDatasetRequest):
    try:
        historical_data = [
            record.model_dump()
            for record in request.historical_data
        ]

        result = prepare_prediction_dataset(historical_data)

        return {
            "status": "success",
            "message": "Prediction dataset prepared successfully",
            "data": {
                "symbol": request.symbol.upper(),
                **result,
            },
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error
