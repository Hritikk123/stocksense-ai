
from fastapi import APIRouter, HTTPException

from app.ml.model_metrics_service import get_stock_model_metrics

router = APIRouter()


@router.get("/stocks/{symbol}/model-metrics")
def get_model_metrics(symbol: str):
    try:
        result = get_stock_model_metrics(symbol)

        return {
            "status": "success",
            "message": "Model metrics retrieved successfully",
            "data": result,
        }

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        ) from error

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error
