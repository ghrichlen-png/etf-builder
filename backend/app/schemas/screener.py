from typing import List, Literal, Optional, Union

from pydantic import BaseModel


class ScreenerRule(BaseModel):
    field: str
    operator: Literal["gt", "lt", "gte", "lte", "eq", "contains"]
    value: Union[float, str]


class ScreenerRequest(BaseModel):
    rules: List[ScreenerRule]
    limit: int = 50


class ScreenerResult(BaseModel):
    symbol: str
    name: str
    price: Optional[float] = None
    market_cap: Optional[float] = None
    sector: Optional[str] = None
    pe_ratio: Optional[float] = None
    dividend_yield: Optional[float] = None
    beta: Optional[float] = None
    price_change_1y: Optional[float] = None
