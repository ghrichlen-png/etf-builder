from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.db.models import Fund, Holding, User
from app.routers.auth import get_current_user
from app.schemas.holding import HoldingCreate, HoldingRead
from app.services.rebalance_service import normalize_weights

router = APIRouter()


async def _get_fund_or_404(fund_id: str, user_id: str, db: AsyncSession) -> Fund:
    result = await db.execute(
        select(Fund).where(Fund.id == fund_id, Fund.user_id == user_id)
    )
    fund = result.scalar_one_or_none()
    if not fund:
        raise HTTPException(status_code=404, detail="Fund not found")
    return fund


@router.get("/{fund_id}/holdings", response_model=List[HoldingRead])
async def list_holdings(
    fund_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    await _get_fund_or_404(fund_id, user.id, db)
    result = await db.execute(select(Holding).where(Holding.fund_id == fund_id))
    return result.scalars().all()


@router.put("/{fund_id}/holdings", response_model=HoldingRead, status_code=201)
async def upsert_holding(
    fund_id: str,
    body: HoldingCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    await _get_fund_or_404(fund_id, user.id, db)
    result = await db.execute(
        select(Holding).where(
            Holding.fund_id == fund_id, Holding.symbol == body.symbol
        )
    )
    holding = result.scalar_one_or_none()
    if holding:
        for field, value in body.model_dump(exclude_unset=True).items():
            setattr(holding, field, value)
    else:
        holding = Holding(**body.model_dump(), fund_id=fund_id)
        db.add(holding)
    await db.flush()
    await db.refresh(holding)
    return holding


@router.delete("/{fund_id}/holdings/{holding_id}", status_code=204)
async def delete_holding(
    fund_id: str,
    holding_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    await _get_fund_or_404(fund_id, user.id, db)
    result = await db.execute(
        select(Holding).where(
            Holding.id == holding_id, Holding.fund_id == fund_id
        )
    )
    holding = result.scalar_one_or_none()
    if not holding:
        raise HTTPException(status_code=404, detail="Holding not found")
    await db.delete(holding)


@router.post("/{fund_id}/rebalance", response_model=List[HoldingRead])
async def rebalance_fund(
    fund_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    await _get_fund_or_404(fund_id, user.id, db)
    result = await db.execute(select(Holding).where(Holding.fund_id == fund_id))
    holdings = list(result.scalars().all())
    normalized = normalize_weights(holdings)
    for holding, weight in zip(holdings, normalized):
        holding.weight = weight
    await db.flush()
    return holdings
