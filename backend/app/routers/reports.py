from __future__ import annotations

import logging
from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.report import IncomeVsExpense, NetWorthHistory, NetWorthPoint, SavingsRatePoint, SpendingReport
from app.services.analytics import (
    get_category_trends,
    get_income_vs_expense,
    get_monthly_summary,
    get_net_worth_history,
    get_spending_by_category,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.get("/spending", response_model=SpendingReport)
async def spending_report(
    months: int = Query(1, ge=1, le=12),
    db: AsyncSession = Depends(get_db),
):
    today = date.today()
    if months == 1:
        start = date(today.year, today.month, 1)
    else:
        y, m = today.year, today.month - months + 1
        while m <= 0:
            m += 12
            y -= 1
        start = date(y, m, 1)

    categories = await get_spending_by_category(db, start, today)
    total = sum(c["amount"] for c in categories)
    month_str = f"{today.year}-{today.month:02d}"
    return SpendingReport(month=month_str, total=total, categories=categories)


@router.get("/income-vs-expense", response_model=list[IncomeVsExpense])
async def income_vs_expense(
    months: int = Query(6, ge=1, le=24),
    db: AsyncSession = Depends(get_db),
):
    data = await get_income_vs_expense(db, months)
    return [IncomeVsExpense(**d) for d in data]


@router.get("/category-trends")
async def category_trends(
    months: int = Query(6, ge=1, le=12),
    db: AsyncSession = Depends(get_db),
):
    return await get_category_trends(db, months)


@router.get("/net-worth", response_model=NetWorthHistory)
async def net_worth_history(
    months: int = Query(12, ge=1, le=36),
    db: AsyncSession = Depends(get_db),
):
    data = await get_net_worth_history(db, months)
    return NetWorthHistory(history=[NetWorthPoint(**d) for d in data])


@router.get("/savings-rate", response_model=list[SavingsRatePoint])
async def savings_rate(
    months: int = Query(6, ge=1, le=24),
    db: AsyncSession = Depends(get_db),
):
    data = await get_income_vs_expense(db, months)
    return [
        SavingsRatePoint(
            month=d["month"],
            income=d["income"],
            expenses=d["expense"],
            savings=d["net"],
            rate=round(d["net"] / d["income"] * 100, 1) if d["income"] > 0 else 0,
        )
        for d in data
    ]
