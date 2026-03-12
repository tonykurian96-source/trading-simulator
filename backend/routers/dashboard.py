from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user
from models.user import User
from models.transaction import Transaction
from services.trade_service import get_portfolio_summary

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/")
async def get_dashboard(db: Session = Depends(get_db),
                        current_user: User = Depends(get_current_user)):
    portfolio = await get_portfolio_summary(db, current_user)
    recent = (db.query(Transaction)
              .filter(Transaction.user_id == current_user.id)
              .order_by(Transaction.executed_at.desc())
              .limit(5).all())
    return {
        "user": {"first_name": current_user.first_name,
                 "last_name": current_user.last_name,
                 "email": current_user.email},
        "portfolio_value": portfolio["portfolio_value"],
        "total_value": portfolio["total_value"],
        "cash_balance": portfolio["cash_balance"],
        "total_gain_loss": portfolio["total_gain_loss"],
        "total_gain_loss_pct": portfolio["total_gain_loss_pct"],
        "holdings_count": len(portfolio["holdings"]),
        "top_holdings": portfolio["holdings"][:3],
        "recent_transactions": [
            {"id": t.id, "symbol": t.symbol, "side": t.side,
             "shares": t.shares, "price": t.price,
             "total_amount": t.total_amount, "executed_at": t.executed_at}
            for t in recent
        ],
    }
