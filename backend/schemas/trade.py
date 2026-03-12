from pydantic import BaseModel, field_validator
from typing import Optional
from models.transaction import TradeSide, OrderType, OrderDuration
from datetime import datetime


class TradeRequest(BaseModel):
    symbol: str
    side: TradeSide
    shares: float
    order_type: OrderType = OrderType.MARKET
    order_duration: OrderDuration = OrderDuration.DAY
    limit_price: Optional[float] = None

    @field_validator("shares")
    @classmethod
    def shares_positive(cls, v):
        if v <= 0:
            raise ValueError("Shares must be > 0")
        return v

    @field_validator("symbol")
    @classmethod
    def symbol_upper(cls, v):
        return v.upper().strip()


class HoldingResponse(BaseModel):
    id: int
    symbol: str
    company_name: str
    shares: float
    avg_cost: float
    purchased_at: datetime

    model_config = {"from_attributes": True}


class TransactionResponse(BaseModel):
    id: int
    symbol: str
    company_name: str
    side: TradeSide
    order_type: OrderType
    order_duration: OrderDuration
    shares: float
    price: float
    total_amount: float
    executed_at: datetime

    model_config = {"from_attributes": True}
