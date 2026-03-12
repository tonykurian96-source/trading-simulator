from fastapi import APIRouter, Depends, Query
from core.security import get_current_user
from models.user import User
from services.stock_service import get_stock_quote, get_chart_data, search_symbols, get_company_overview

router = APIRouter(prefix="/stocks", tags=["Stocks"])


@router.get("/quote/{symbol}")
async def quote(symbol: str, _: User = Depends(get_current_user)):
    return await get_stock_quote(symbol.upper())


@router.get("/chart/{symbol}")
async def chart(symbol: str,
                range: str = Query("1M", pattern="^(1D|1M|6M|1Y|5Y|MAX)$"),
                _: User = Depends(get_current_user)):
    return await get_chart_data(symbol.upper(), range)


@router.get("/search")
async def search(q: str = Query(..., min_length=1), _: User = Depends(get_current_user)):
    return await search_symbols(q)


@router.get("/overview/{symbol}")
async def overview(symbol: str, _: User = Depends(get_current_user)):
    return await get_company_overview(symbol.upper())
