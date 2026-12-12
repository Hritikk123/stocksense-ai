
from fastapi import APIRouter

from app.schemas.portfolio import (
    PortfolioRequest,
    PortfolioAnalysisResponse
)

from app.services.portfolio_service import analyse_portfolio


router = APIRouter(
    prefix="/portfolio",
    tags=["Portfolio"]
)


@router.post(
    "/analysis",
    response_model=PortfolioAnalysisResponse
)
def portfolio_analysis(request: PortfolioRequest):

    result = analyse_portfolio(
        symbol=request.symbol,
        price=request.price,
        quantity=request.quantity
    )

    return result
