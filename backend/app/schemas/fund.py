from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel

from app.schemas.holding import HoldingRead


class FundCreate(BaseModel):
    name: str
    ticker: str
    description: str = ""


class FundUpdate(BaseModel):
    name: Optional[str] = None
    ticker: Optional[str] = None
    description: Optional[str] = None
    total_value: Optional[float] = None


class FundRead(BaseModel):
    id: str
    user_id: str
    name: str
    ticker: str
    description: str
    total_value: float
    created_at: datetime
    updated_at: datetime
    holdings: List[HoldingRead] = []

    model_config = {"from_attributes": True}


class BacktestRequest(BaseModel):
    start_date: str  # YYYY-MM-DD
    end_date: str    # YYYY-MM-DD


class BacktestResult(BaseModel):
    fund_id: str
    start_date: str
    end_date: str
    total_return_pct: float
    snapshots: List[dict]
