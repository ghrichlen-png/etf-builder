from typing import List

from fastapi import APIRouter, Depends, Query

from app.db.models import User
from app.routers.auth import get_current_user
from app.schemas.screener import ScreenerRequest, ScreenerResult
from app.services.fmp_service import fmp
from app.services.screener_service import run_screener

router = APIRouter()


@router.post("/run", response_model=List[ScreenerResult])
async def screen_stocks(
    body: ScreenerRequest,
    user: User = Depends(get_current_user),
):
    return await run_screener(body.rules, body.limit)


@router.get("/fields")
async def get_screener_fields():
    return {
        "fields": [
            {"key": "marketCap", "label": "Market Cap", "type": "number"},
            {"key": "peRatio", "label": "P/E Ratio", "type": "number"},
            {"key": "dividendYield", "label": "Dividend Yield", "type": "number"},
            {"key": "beta", "label": "Beta", "type": "number"},
            {"key": "volume", "label": "Volume", "type": "number"},
            {"key": "sector", "label": "Sector", "type": "string"},
            {"key": "priceChange1Y", "label": "1Y Change %", "type": "number"},
        ]
    }


@router.get("/search")
async def search_symbols(
    q: str = Query(..., min_length=1),
    user: User = Depends(get_current_user),
):
    results = await fmp.search(q, limit=20)
    return [
        {"symbol": r.get("symbol"), "name": r.get("name"), "stockExchange": r.get("stockExchange")}
        for r in results
    ]
