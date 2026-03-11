from __future__ import annotations

import logging
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.budget import Budget
from app.models.category import Category
from app.models.transaction import Transaction
from app.schemas.budget import BudgetCreate, BudgetResponse, BudgetSummary, BudgetUpdate

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/budgets", tags=["budgets"])


async def _compute_spent(db: AsyncSession, category_id: int, month: str) -> float:
    year, mon = int(month[:4]), int(month[5:7])
    start = date(year, mon, 1)
    end = date(year + 1, 1, 1) if mon == 12 else date(year, mon + 1, 1)
    result = await db.execute(
        select(func.coalesce(func.sum(Transaction.amount), 0)).where(
            and_(
                Transaction.category_id == category_id,
                Transaction.type == "expense",
                Transaction.date >= start,
                Transaction.date < end,
            )
        )
    )
    return float(result.scalar())


async def _enrich_budget(db: AsyncSession, budget: Budget) -> BudgetResponse:
    spent = await _compute_spent(db, budget.category_id, budget.month)
    cat_result = await db.execute(select(Category.name).where(Category.id == budget.category_id))
    cat_name = cat_result.scalar_one_or_none()
    resp = BudgetResponse.model_validate(budget)
    resp.spent = spent
    resp.category_name = cat_name
    return resp


@router.get("", response_model=list[BudgetResponse])
async def list_budgets(
    month: str | None = Query(None, description="YYYY-MM, defaults to current month"),
    db: AsyncSession = Depends(get_db),
):
    if not month:
        today = date.today()
        month = f"{today.year}-{today.month:02d}"
    result = await db.execute(select(Budget).where(Budget.month == month))
    budgets = result.scalars().all()
    return [await _enrich_budget(db, b) for b in budgets]


@router.get("/summary", response_model=BudgetSummary)
async def budget_summary(
    month: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    if not month:
        today = date.today()
        month = f"{today.year}-{today.month:02d}"
    result = await db.execute(select(Budget).where(Budget.month == month))
    budgets = result.scalars().all()
    enriched = [await _enrich_budget(db, b) for b in budgets]
    total_budget = sum(b.amount for b in enriched)
    total_spent = sum(b.spent for b in enriched)
    return BudgetSummary(
        month=month,
        total_budget=total_budget,
        total_spent=total_spent,
        remaining=total_budget - total_spent,
        budgets=enriched,
    )


@router.post("", response_model=BudgetResponse, status_code=201)
async def create_budget(data: BudgetCreate, db: AsyncSession = Depends(get_db)):
    budget = Budget(**data.model_dump())
    db.add(budget)
    await db.commit()
    await db.refresh(budget)
    return await _enrich_budget(db, budget)


@router.put("/{budget_id}", response_model=BudgetResponse)
async def update_budget(budget_id: int, data: BudgetUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Budget).where(Budget.id == budget_id))
    budget = result.scalar_one_or_none()
    if not budget:
        raise HTTPException(status_code=404, detail="Budget not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(budget, key, value)
    await db.commit()
    await db.refresh(budget)
    return await _enrich_budget(db, budget)


@router.delete("/{budget_id}", status_code=204)
async def delete_budget(budget_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Budget).where(Budget.id == budget_id))
    budget = result.scalar_one_or_none()
    if not budget:
        raise HTTPException(status_code=404, detail="Budget not found")
    await db.delete(budget)
    await db.commit()
