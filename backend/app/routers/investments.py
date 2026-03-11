from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.goal import Goal
from app.models.investment import Investment
from app.schemas.investment import InvestmentCreate, InvestmentResponse, InvestmentSummary, InvestmentUpdate

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/investments", tags=["investments"])


@router.get("", response_model=list[InvestmentResponse])
async def list_investments(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Investment).order_by(Investment.type, Investment.name))
    investments = result.scalars().all()
    items = []
    for inv in investments:
        resp = InvestmentResponse.model_validate(inv)
        if inv.goal_id:
            g = await db.execute(select(Goal.name).where(Goal.id == inv.goal_id))
            resp.goal_name = g.scalar_one_or_none()
        items.append(resp)
    return items


@router.get("/summary", response_model=InvestmentSummary)
async def investment_summary(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Investment))
    investments = result.scalars().all()
    total_invested = sum(i.invested_amount for i in investments)
    total_current = sum(i.current_value for i in investments)
    total_return = total_current - total_invested
    overall_pct = round((total_return / total_invested * 100), 2) if total_invested > 0 else 0

    # Allocation by type
    type_totals: dict[str, float] = {}
    for inv in investments:
        type_totals[inv.type] = type_totals.get(inv.type, 0) + inv.current_value
    allocation = [
        {"type": t, "value": v, "percent": round(v / total_current * 100, 1) if total_current > 0 else 0}
        for t, v in sorted(type_totals.items(), key=lambda x: -x[1])
    ]

    return InvestmentSummary(
        total_invested=total_invested,
        total_current_value=total_current,
        total_return=total_return,
        overall_return_percent=overall_pct,
        allocation=allocation,
    )


@router.post("", response_model=InvestmentResponse, status_code=201)
async def create_investment(data: InvestmentCreate, db: AsyncSession = Depends(get_db)):
    inv = Investment(**data.model_dump())
    db.add(inv)
    await db.commit()
    await db.refresh(inv)
    logger.info("Created investment: %s (%s)", inv.name, inv.type)
    return inv


@router.put("/{inv_id}", response_model=InvestmentResponse)
async def update_investment(inv_id: int, data: InvestmentUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Investment).where(Investment.id == inv_id))
    inv = result.scalar_one_or_none()
    if not inv:
        raise HTTPException(status_code=404, detail="Investment not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(inv, key, value)
    await db.commit()
    await db.refresh(inv)
    return inv


@router.delete("/{inv_id}", status_code=204)
async def delete_investment(inv_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Investment).where(Investment.id == inv_id))
    inv = result.scalar_one_or_none()
    if not inv:
        raise HTTPException(status_code=404, detail="Investment not found")
    await db.delete(inv)
    await db.commit()
