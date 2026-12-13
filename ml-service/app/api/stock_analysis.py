
from fastapi import APIRouter, HTTPException

from app.schemas.stock_analysis import (
    StockAnalysisRequest,
    StockAnalysisResponse
)

from app.services.stock_analysis_service import analyse_stock


router = APIRouter(
    prefix="/stocks",
    tags=["Stock Analysis"]
)


@router.post(
    "/analysis",
    response_model=StockAnalysisResponse
)
def stock_analysis(request: StockAnalysisRequest):

    try:
        result = analyse_stock(
            symbol=request.symbol,
            prices=request.prices,
            sma_window=request.sma_window
        )

        return result

    except (ValueError, ZeroDivisionError) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
