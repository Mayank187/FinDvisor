import logging
from datetime import date, timedelta

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.account import Account
from app.models.budget import Budget
from app.models.goal import Goal
from app.models.investment import Investment
from app.models.liability import Liability
from app.models.transaction import Transaction

logger = logging.getLogger(__name__)


async def calculate_financial_health_score(session: AsyncSession) -> dict:
    today = date.today()
    month_start = date(today.year, today.month, 1)
    three_months_ago = today - timedelta(days=90)

    # --- Savings Rate Score (20%) ---
    income_3m = await _sum_transactions(session, "income", three_months_ago, today)
    expense_3m = await _sum_transactions(session, "expense", three_months_ago, today)
    avg_monthly_income = income_3m / 3 if income_3m > 0 else 0
    avg_monthly_expense = expense_3m / 3
    savings_rate = ((avg_monthly_income - avg_monthly_expense) / avg_monthly_income * 100) if avg_monthly_income > 0 else 0
    savings_rate_score = min(100, max(0, savings_rate * 4))  # 25% savings = 100

    # --- Emergency Fund Score (20%) ---
    # Check accounts typed as emergency or savings
    liquid_result = await session.execute(
        select(func.coalesce(func.sum(Account.current_balance), 0)).where(
            Account.type.in_(["savings", "cash", "emergency"])
        )
    )
    liquid = float(liquid_result.scalar())
    months_covered = (liquid / avg_monthly_expense) if avg_monthly_expense > 0 else 12
    emergency_fund_score = min(100, (months_covered / 6) * 100)  # 6 months = 100

    # --- Debt Burden Score (15%) ---
    liabilities_result = await session.execute(
        select(func.coalesce(func.sum(Liability.emi), 0))
    )
    total_emi = float(liabilities_result.scalar())
    debt_ratio = (total_emi / avg_monthly_income * 100) if avg_monthly_income > 0 else 0
    debt_burden_score = max(0, 100 - debt_ratio * 2.5)  # 40% debt = 0

    # --- Budget Adherence Score (15%) ---
    month_str = f"{today.year}-{today.month:02d}"
    budgets_result = await session.execute(select(Budget).where(Budget.month == month_str))
    budgets = budgets_result.scalars().all()
    if budgets:
        adherence_scores = []
        for b in budgets:
            spent = await _budget_spent(session, b.category_id, month_start, today)
            if b.amount > 0:
                pct = spent / b.amount
                adherence_scores.append(max(0, 100 - max(0, (pct - 1) * 200)))
            else:
                adherence_scores.append(100)
        budget_adherence_score = sum(adherence_scores) / len(adherence_scores)
    else:
        budget_adherence_score = 50  # neutral if no budgets set

    # --- Goal Funding Score (15%) ---
    goals_result = await session.execute(select(Goal).where(Goal.status == "active"))
    goals = goals_result.scalars().all()
    if goals:
        goal_scores = []
        for g in goals:
            if g.target_amount > 0:
                progress = (g.current_amount / g.target_amount) * 100
                goal_scores.append(min(100, progress))
            else:
                goal_scores.append(100)
        goal_funding_score = sum(goal_scores) / len(goal_scores)
    else:
        goal_funding_score = 50

    # --- Investment Regularity Score (15%) ---
    inv_result = await session.execute(
        select(func.count()).select_from(Investment).where(Investment.monthly_contribution > 0)
    )
    active_sips = int(inv_result.scalar())
    investment_regularity_score = min(100, active_sips * 25)  # 4+ active = 100

    # --- Overall ---
    overall = (
        savings_rate_score * 0.20
        + emergency_fund_score * 0.20
        + debt_burden_score * 0.15
        + budget_adherence_score * 0.15
        + goal_funding_score * 0.15
        + investment_regularity_score * 0.15
    )
    overall = round(overall, 1)

    # Label
    if overall >= 80:
        label = "Excellent"
    elif overall >= 65:
        label = "Good"
    elif overall >= 50:
        label = "Fair"
    elif overall >= 35:
        label = "Needs Attention"
    else:
        label = "Critical"

    # Improvements
    improvements = []
    if savings_rate_score < 60:
        improvements.append("Increase your savings rate — aim for at least 20% of income.")
    if emergency_fund_score < 60:
        improvements.append("Build your emergency fund to cover at least 6 months of expenses.")
    if debt_burden_score < 60:
        improvements.append("Reduce debt — your EMIs are consuming a large portion of income.")
    if budget_adherence_score < 60:
        improvements.append("Stick to your budgets — review categories where you overspend.")
    if goal_funding_score < 60:
        improvements.append("Increase contributions towards your financial goals.")
    if investment_regularity_score < 60:
        improvements.append("Start or increase regular investments (SIPs, RDs, etc.).")

    return {
        "overall_score": overall,
        "label": label,
        "sub_scores": {
            "savings_rate_score": round(savings_rate_score, 1),
            "emergency_fund_score": round(emergency_fund_score, 1),
            "debt_burden_score": round(debt_burden_score, 1),
            "budget_adherence_score": round(budget_adherence_score, 1),
            "goal_funding_score": round(goal_funding_score, 1),
            "investment_regularity_score": round(investment_regularity_score, 1),
        },
        "improvements": improvements,
    }


async def _sum_transactions(session: AsyncSession, txn_type: str, start: date, end: date) -> float:
    result = await session.execute(
        select(func.coalesce(func.sum(Transaction.amount), 0)).where(
            and_(Transaction.date >= start, Transaction.date <= end, Transaction.type == txn_type)
        )
    )
    return float(result.scalar())


async def _budget_spent(session: AsyncSession, category_id: int, start: date, end: date) -> float:
    result = await session.execute(
        select(func.coalesce(func.sum(Transaction.amount), 0)).where(
            and_(
                Transaction.date >= start,
                Transaction.date <= end,
                Transaction.type == "expense",
                Transaction.category_id == category_id,
            )
        )
    )
    return float(result.scalar())
