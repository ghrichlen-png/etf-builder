from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.database import get_db
from app.db.models import Fund, User
from app.routers.auth import get_current_user
from app.schemas.fund import FundCreate, FundRead, FundUpdate

router = APIRouter()


@router.get("/", response_model=List[FundRead])
async def list_funds(
    db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)
):
    result = await db.execute(
        select(Fund)
        .where(Fund.user_id == user.id)
        .options(selectinload(Fund.holdings))
        .order_by(Fund.created_at.desc())
    )
    return result.scalars().all()


@router.post("/", response_model=FundRead, status_code=201)
async def create_fund(
    body: FundCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    fund = Fund(**body.model_dump(), user_id=user.id)
    db.add(fund)
    await db.flush()
    await db.refresh(fund, ["holdings"])
    return fund


@router.get("/{fund_id}", response_model=FundRead)
async def get_fund(
    fund_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Fund)
        .where(Fund.id == fund_id, Fund.user_id == user.id)
        .options(selectinload(Fund.holdings))
    )
    fund = result.scalar_one_or_none()
    if not fund:
        raise HTTPException(status_code=404, detail="Fund not found")
    return fund


@router.patch("/{fund_id}", response_model=FundRead)
async def update_fund(
    fund_id: str,
    body: FundUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Fund)
        .where(Fund.id == fund_id, Fund.user_id == user.id)
        .options(selectinload(Fund.holdings))
    )
    fund = result.scalar_one_or_none()
    if not fund:
        raise HTTPException(status_code=404, detail="Fund not found")
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(fund, field, value)
    await db.flush()
    return fund


@router.delete("/{fund_id}", status_code=204)
async def delete_fund(
    fund_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Fund).where(Fund.id == fund_id, Fund.user_id == user.id)
    )
    fund = result.scalar_one_or_none()
    if not fund:
        raise HTTPException(status_code=404, detail="Fund not found")
    await db.delete(fund)
