from typing import List

from app.schemas.screener import ScreenerResult, ScreenerRule
from app.services.fmp_service import fmp


async def run_screener(rules: List[ScreenerRule], limit: int = 50) -> List[ScreenerResult]:
    filters: dict = {"limit": limit}

    for rule in rules:
        val_str = str(rule.value)
        if rule.field == "marketCap":
            key = "marketCapMoreThan" if rule.operator in ("gt", "gte") else "marketCapLowerThan"
            filters[key] = int(float(val_str))
        elif rule.field == "sector" and rule.operator in ("eq", "contains"):
            filters["sector"] = val_str
        elif rule.field == "beta":
            key = "betaMoreThan" if rule.operator in ("gt", "gte") else "betaLowerThan"
            filters[key] = float(val_str)
        elif rule.field == "dividendYield" and rule.operator in ("gt", "gte"):
            filters["dividendMoreThan"] = float(val_str)
        elif rule.field == "volume" and rule.operator in ("gt", "gte"):
            filters["volumeMoreThan"] = int(float(val_str))
        elif rule.field == "peRatio":
            key = "priceToEarningsRatioLowerThan" if rule.operator in ("lt", "lte") else "priceToEarningsRatioMoreThan"
            filters[key] = float(val_str)

    raw = await fmp.get_stock_screener(filters)

    return [
        ScreenerResult(
            symbol=s.get("symbol", ""),
            name=s.get("companyName", ""),
            price=s.get("price"),
            market_cap=s.get("marketCap"),
            sector=s.get("sector"),
            pe_ratio=s.get("priceEarningsRatio"),
            dividend_yield=s.get("lastAnnualDividend"),
            beta=s.get("beta"),
            price_change_1y=None,
        )
        for s in raw
    ]
