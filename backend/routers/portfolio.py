from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user
from models.user import User
from models.transaction import Transaction
from schemas.trade import TradeRequest, TransactionResponse
from services.trade_service import execute_trade, get_portfolio_summary

router = APIRouter(prefix="/portfolio", tags=["Portfolio"])


@router.get("/")
async def get_portfolio(db: Session = Depends(get_db),
                        current_user: User = Depends(get_current_user)):
    return await get_portfolio_summary(db, current_user)


@router.get("/holding/{symbol}")
async def get_symbol_holding(symbol: str, db: Session = Depends(get_db),
                             current_user: User = Depends(get_current_user)):
    portfolio = db.query(Portfolio).filter(Portfolio.user_id == current_user.id).first()
    if not portfolio:
        return {"symbol": symbol, "shares": 0}
    
    holding = db.query(Holding).filter(
        Holding.portfolio_id == portfolio.id,
        Holding.symbol == symbol.upper()
    ).first()
    
    if not holding:
        return {"symbol": symbol, "shares": 0}
    
    return {
        "symbol": holding.symbol,
        "shares": holding.shares,
        "avg_cost": holding.avg_cost,
        "company_name": holding.company_name
    }


@router.post("/trade", response_model=TransactionResponse)
async def trade(body: TradeRequest, db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user)):
    return await execute_trade(db, current_user, body)


@router.get("/transactions", response_model=list[TransactionResponse])
def get_transactions(db: Session = Depends(get_db),
                     current_user: User = Depends(get_current_user),
                     skip: int = Query(0, ge=0),
                     limit: int = Query(50, le=200)):
    return (db.query(Transaction)
            .filter(Transaction.user_id == current_user.id)
            .order_by(Transaction.executed_at.desc())
            .offset(skip).limit(limit).all())
