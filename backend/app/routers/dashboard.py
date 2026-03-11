from __future__ import annotations

import logging
from datetime import date

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.account import Account
from app.models.budget import Budget
from app.models.category import Category
from app.models.goal import Goal
from app.models.liability import Liability
from app.models.subscription import Subscription
from app.models.transaction import Transaction
from app.schemas.dashboard import (
    BudgetSummaryItem,
    DashboardResponse,
    GoalProgress,
    RecentTransaction,
    TopCategory,
    UpcomingBill,
)
from app.services.analytics import get_monthly_burn_rate, get_monthly_summary

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardResponse)
async def get_dashboard(
    request: Request,
    month: str | None = Query(None, description="YYYY-MM"),
    db: AsyncSession = Depends(get_db),
):
    today = date.today()
    if not month:
        month = f"{today.year}-{today.month:02d}"
    year, mon = int(month[:4]), int(month[5:7])

    # Monthly summary
    summary = await get_monthly_summary(db, year, mon)

    # Total balance
    bal_result = await db.execute(
        select(func.coalesce(func.sum(Account.current_balance), 0)).where(
            Account.include_in_net_worth == True  # noqa: E712
        )
    )
    total_balance = float(bal_result.scalar())

    # Net worth
    liab_result = await db.execute(
        select(func.coalesce(func.sum(Liability.outstanding_balance), 0))
    )
    total_liabilities = float(liab_result.scalar())
    net_worth = total_balance - total_liabilities

    # Budget summary
    month_start = date(year, mon, 1)
    month_end = date(year + 1, 1, 1) if mon == 12 else date(year, mon + 1, 1)
    budget_result = await db.execute(select(Budget).where(Budget.month == month))
    budgets = budget_result.scalars().all()
    budget_total = sum(b.amount for b in budgets)
    budget_used = 0.0
    for b in budgets:
        spent_r = await db.execute(
            select(func.coalesce(func.sum(Transaction.amount), 0)).where(
                and_(
                    Transaction.category_id == b.category_id,
                    Transaction.type == "expense",
                    Transaction.date >= month_start,
                    Transaction.date < month_end,
                )
            )
        )
        budget_used += float(spent_r.scalar())

    # Top categories
    total_exp = summary["expenses"] or 1
    top_categories = [
        TopCategory(
            name=c["name"],
            amount=c["amount"],
            percentage=round(c["amount"] / total_exp * 100, 1),
        )
        for c in summary["top_categories"]
    ]

    # Upcoming bills
    sub_result = await db.execute(
        select(Subscription)
        .where(Subscription.active == True, Subscription.next_due_date >= today)  # noqa: E712
        .order_by(Subscription.next_due_date)
        .limit(5)
    )
    upcoming_bills = [
        UpcomingBill(
            name=s.name,
            amount=s.amount,
            due_date=s.next_due_date.isoformat() if s.next_due_date else "",
            days_until_due=(s.next_due_date - today).days if s.next_due_date else 0,
        )
        for s in sub_result.scalars().all()
    ]

    # Goal progress
    goal_result = await db.execute(select(Goal).where(Goal.status == "active"))
    goal_progress = [
        GoalProgress(
            name=g.name,
            target=g.target_amount,
            current=g.current_amount,
            percentage=round(g.current_amount / g.target_amount * 100, 1) if g.target_amount > 0 else 0,
        )
        for g in goal_result.scalars().all()
    ]

    # Monthly burn
    monthly_burn = await get_monthly_burn_rate(db)

    # Recent transactions
    recent_result = await db.execute(
        select(Transaction).order_by(Transaction.date.desc()).limit(5)
    )
    recent_txns = []
    for txn in recent_result.scalars().all():
        cat_name = None
        if txn.category_id:
            cr = await db.execute(select(Category.name).where(Category.id == txn.category_id))
            cat_name = cr.scalar_one_or_none()
        recent_txns.append(
            RecentTransaction(
                id=txn.id,
                date=txn.date.isoformat(),
                amount=txn.amount,
                type=txn.type,
                description=txn.description,
                category_name=cat_name,
            )
        )

    # AI summary (best-effort)
    ai_summary = None
    try:
        llm = request.app.state.llm
        ai_summary = await llm.generate_monthly_summary(summary)
    except Exception:
        pass

    return DashboardResponse(
        total_balance=total_balance,
        month_income=summary["income"],
        month_expenses=summary["expenses"],
        month_savings=summary["savings"],
        savings_rate=summary["savings_rate"],
        budget_summary=BudgetSummaryItem(used=budget_used, total=budget_total),
        top_categories=top_categories,
        upcoming_bills=upcoming_bills,
        goal_progress=goal_progress,
        net_worth=net_worth,
        monthly_burn=monthly_burn,
        recent_transactions=recent_txns,
        ai_summary=ai_summary,
    )
