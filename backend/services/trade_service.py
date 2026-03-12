from sqlalchemy.orm import Session
from fastapi import HTTPException
from models.user import User
from models.portfolio import Portfolio, Holding
from models.transaction import Transaction, TradeSide
from schemas.trade import TradeRequest
from services.stock_service import get_stock_quote


async def execute_trade(db: Session, user: User, trade: TradeRequest) -> Transaction:
    quote = await get_stock_quote(trade.symbol)
    price = quote["price"]
    company_name = quote["name"]
    total = round(price * trade.shares, 2)

    portfolio = db.query(Portfolio).filter(Portfolio.user_id == user.id).first()
    if not portfolio:
        portfolio = Portfolio(user_id=user.id)
        db.add(portfolio)
        db.flush()

    holding = db.query(Holding).filter(
        Holding.portfolio_id == portfolio.id,
        Holding.symbol == trade.symbol
    ).first()

    if trade.side == TradeSide.BUY:
        if user.cash_balance < total:
            raise HTTPException(400, "Insufficient funds")
        user.cash_balance = round(user.cash_balance - total, 2)
        if holding:
            new_shares = holding.shares + trade.shares
            holding.avg_cost = round((holding.shares * holding.avg_cost + total) / new_shares, 4)
            holding.shares = new_shares
        else:
            db.add(Holding(portfolio_id=portfolio.id, symbol=trade.symbol,
                           company_name=company_name, shares=trade.shares, avg_cost=price))
    else:
        if not holding or holding.shares < trade.shares:
            raise HTTPException(400, f"Insufficient shares. You hold {holding.shares if holding else 0}")
        holding.shares = round(holding.shares - trade.shares, 6)
        user.cash_balance = round(user.cash_balance + total, 2)
        if holding.shares == 0:
            db.delete(holding)

    txn = Transaction(user_id=user.id, symbol=trade.symbol, company_name=company_name,
                      side=trade.side, order_type=trade.order_type,
                      order_duration=trade.order_duration,
                      shares=trade.shares, price=price, total_amount=total)
    db.add(txn)
    db.commit()
    db.refresh(txn)
    return txn


async def get_portfolio_summary(db: Session, user: User) -> dict:
    portfolio = db.query(Portfolio).filter(Portfolio.user_id == user.id).first()
    holdings_data = []
    total_market_value = 0.0
    total_cost_basis = 0.0

    if portfolio:
        for h in portfolio.holdings:
            try:
                quote = await get_stock_quote(h.symbol)
                current_price = quote["price"]
            except Exception:
                current_price = h.avg_cost
            mv = current_price * h.shares
            cb = h.avg_cost * h.shares
            total_market_value += mv
            total_cost_basis += cb
            holdings_data.append({
                "id": h.id, "symbol": h.symbol, "company_name": h.company_name,
                "shares": h.shares, "avg_cost": h.avg_cost, "current_price": current_price,
                "market_value": round(mv, 2),
                "gain_loss": round(mv - cb, 2),
                "gain_loss_pct": round((mv - cb) / cb * 100, 2) if cb else 0,
                "purchased_at": h.purchased_at,
            })

    gain = total_market_value - total_cost_basis
    return {
        "holdings": holdings_data,
        "cash_balance": user.cash_balance,
        "portfolio_value": round(total_market_value, 2),
        "total_value": round(total_market_value + user.cash_balance, 2),
        "total_gain_loss": round(gain, 2),
        "total_gain_loss_pct": round(gain / total_cost_basis * 100, 2) if total_cost_basis else 0,
    }
