from typing import Optional

from pydantic import BaseModel, Field


class HoldingCreate(BaseModel):
    symbol: str
    name: str = ""
    weight: float = Field(ge=0, le=100)
    shares: Optional[float] = None
    price: Optional[float] = None
    sector: Optional[str] = None
    market_cap: Optional[float] = None


class HoldingUpdate(BaseModel):
    weight: Optional[float] = Field(None, ge=0, le=100)
    shares: Optional[float] = None
    price: Optional[float] = None
    sector: Optional[str] = None
    market_cap: Optional[float] = None


class HoldingRead(BaseModel):
    id: str
    fund_id: str
    symbol: str
    name: str
    weight: float
    shares: Optional[float]
    price: Optional[float]
    sector: Optional[str]
    market_cap: Optional[float]

    model_config = {"from_attributes": True}
