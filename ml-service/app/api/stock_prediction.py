
from fastapi import APIRouter, HTTPException

from app.schemas.stock_prediction import StockPredictionRequest
from app.ml.stock_prediction_service import predict_next_stock_price

router = APIRouter()


@router.post("/stocks/predict")
def predict_stock(request: StockPredictionRequest):
    try:
        result = predict_next_stock_price(
            symbol=request.symbol,
            historical_data=[
                record.model_dump()
                for record in request.historical_data
            ],
        )

        return {
            "status": "success",
            "message": "Stock price prediction completed successfully",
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
