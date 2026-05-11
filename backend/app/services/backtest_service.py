from typing import List

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import Fund, Holding
from app.services.fmp_service import fmp


async def run_backtest(
    fund_id: str, start_date: str, end_date: str, user_id: str, db: AsyncSession
) -> dict:
    result = await db.execute(
        select(Fund).where(Fund.id == fund_id, Fund.user_id == user_id)
    )
    fund = result.scalar_one_or_none()
    if not fund:
        raise ValueError(f"Fund {fund_id} not found")

    h_result = await db.execute(select(Holding).where(Holding.fund_id == fund_id))
    holdings: List[Holding] = list(h_result.scalars().all())

    snapshots: List[dict] = []

    for holding in holdings:
        prices = await fmp.get_historical_prices(holding.symbol, start_date, end_date)
        if not prices:
            continue
        prices_sorted = sorted(prices, key=lambda p: p["date"])
        start_price = prices_sorted[0]["close"]
        end_price = prices_sorted[-1]["close"]
        holding_return = ((end_price - start_price) / start_price * 100) if start_price else 0.0
        snapshots.append(
            {
                "symbol": holding.symbol,
                "weight": holding.weight,
                "start_price": start_price,
                "end_price": end_price,
                "return_pct": round(holding_return, 2),
            }
        )

    total_return = sum(s["weight"] / 100 * s["return_pct"] for s in snapshots)

    return {
        "fund_id": fund_id,
        "start_date": start_date,
        "end_date": end_date,
        "total_return_pct": round(total_return, 2),
        "snapshots": snapshots,
    }
