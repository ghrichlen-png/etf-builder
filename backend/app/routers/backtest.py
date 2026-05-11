from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.db.models import User
from app.routers.auth import get_current_user
from app.schemas.fund import BacktestRequest, BacktestResult
from app.services.backtest_service import run_backtest

router = APIRouter()


@router.post("/{fund_id}", response_model=BacktestResult)
async def backtest_fund(
    fund_id: str,
    body: BacktestRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await run_backtest(fund_id, body.start_date, body.end_date, user.id, db)
