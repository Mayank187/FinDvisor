import logging
from datetime import date, timedelta

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.account import Account
from app.models.category import Category
from app.models.liability import Liability
from app.models.transaction import Transaction

logger = logging.getLogger(__name__)


async def get_monthly_summary(session: AsyncSession, year: int, month: int) -> dict:
    start = date(year, month, 1)
    if month == 12:
        end = date(year + 1, 1, 1)
    else:
        end = date(year, month + 1, 1)

    # Income
    income_result = await session.execute(
        select(func.coalesce(func.sum(Transaction.amount), 0)).where(
            and_(Transaction.date >= start, Transaction.date < end, Transaction.type == "income")
        )
    )
    income = float(income_result.scalar())

    # Expenses
    expense_result = await session.execute(
        select(func.coalesce(func.sum(Transaction.amount), 0)).where(
            and_(Transaction.date >= start, Transaction.date < end, Transaction.type == "expense")
        )
    )
    expenses = float(expense_result.scalar())

    savings = income - expenses
    savings_rate = round((savings / income) * 100, 1) if income > 0 else 0.0

    # Top categories
    top_cats_q = (
        select(Category.name, func.sum(Transaction.amount).label("total"))
        .join(Transaction, Transaction.category_id == Category.id)
        .where(and_(Transaction.date >= start, Transaction.date < end, Transaction.type == "expense"))
        .group_by(Category.name)
        .order_by(func.sum(Transaction.amount).desc())
        .limit(5)
    )
    top_result = await session.execute(top_cats_q)
    top_categories = [{"name": row[0], "amount": float(row[1])} for row in top_result.all()]

    return {
        "income": income,
        "expenses": expenses,
        "savings": savings,
        "savings_rate": savings_rate,
        "top_categories": top_categories,
    }


async def get_spending_by_category(session: AsyncSession, start_date: date, end_date: date) -> list:
    q = (
        select(Category.name, func.sum(Transaction.amount).label("total"))
        .join(Transaction, Transaction.category_id == Category.id)
        .where(
            and_(
                Transaction.date >= start_date,
                Transaction.date <= end_date,
                Transaction.type == "expense",
            )
        )
        .group_by(Category.name)
        .order_by(func.sum(Transaction.amount).desc())
    )
    result = await session.execute(q)
    return [{"category": row[0], "amount": float(row[1])} for row in result.all()]


async def get_income_vs_expense(session: AsyncSession, months: int = 6) -> list:
    today = date.today()
    results = []
    for i in range(months - 1, -1, -1):
        y = today.year
        m = today.month - i
        while m <= 0:
            m += 12
            y -= 1
        summary = await get_monthly_summary(session, y, m)
        results.append({
            "month": f"{y}-{m:02d}",
            "income": summary["income"],
            "expense": summary["expenses"],
            "net": summary["savings"],
        })
    return results


async def get_net_worth_history(session: AsyncSession, months: int = 12) -> list:
    # Simplified: current snapshot repeated (proper implementation would need historical snapshots)
    accounts_result = await session.execute(
        select(func.coalesce(func.sum(Account.current_balance), 0)).where(
            Account.include_in_net_worth == True  # noqa: E712
        )
    )
    total_assets = float(accounts_result.scalar())

    liabilities_result = await session.execute(
        select(func.coalesce(func.sum(Liability.outstanding_balance), 0))
    )
    total_liabilities = float(liabilities_result.scalar())

    today = date.today()
    results = []
    for i in range(months - 1, -1, -1):
        y = today.year
        m = today.month - i
        while m <= 0:
            m += 12
            y -= 1
        results.append({
            "month": f"{y}-{m:02d}",
            "assets": total_assets,
            "liabilities": total_liabilities,
            "net_worth": total_assets - total_liabilities,
        })
    return results


async def get_category_trends(session: AsyncSession, months: int = 6) -> dict:
    today = date.today()
    trends: dict[str, list] = {}

    for i in range(months - 1, -1, -1):
        y = today.year
        m = today.month - i
        while m <= 0:
            m += 12
            y -= 1
        start = date(y, m, 1)
        if m == 12:
            end = date(y + 1, 1, 1)
        else:
            end = date(y, m + 1, 1)

        q = (
            select(Category.name, func.sum(Transaction.amount).label("total"))
            .join(Transaction, Transaction.category_id == Category.id)
            .where(and_(Transaction.date >= start, Transaction.date < end, Transaction.type == "expense"))
            .group_by(Category.name)
        )
        result = await session.execute(q)
        month_str = f"{y}-{m:02d}"
        for row in result.all():
            cat_name = row[0]
            if cat_name not in trends:
                trends[cat_name] = []
            trends[cat_name].append({"month": month_str, "amount": float(row[1])})

    return trends


async def get_monthly_burn_rate(session: AsyncSession) -> float:
    today = date.today()
    three_months_ago = today - timedelta(days=90)
    result = await session.execute(
        select(func.coalesce(func.sum(Transaction.amount), 0)).where(
            and_(Transaction.date >= three_months_ago, Transaction.type == "expense")
        )
    )
    total = float(result.scalar())
    return round(total / 3, 2)


async def detect_anomalies(session: AsyncSession, month: str) -> list:
    year, mon = int(month[:4]), int(month[5:7])
    start = date(year, mon, 1)
    if mon == 12:
        end = date(year + 1, 1, 1)
    else:
        end = date(year, mon + 1, 1)

    # Get category averages over last 6 months
    six_months_ago = start - timedelta(days=180)
    avg_q = (
        select(Transaction.category_id, func.avg(Transaction.amount).label("avg_amount"))
        .where(and_(Transaction.date >= six_months_ago, Transaction.date < start, Transaction.type == "expense"))
        .group_by(Transaction.category_id)
    )
    avg_result = await session.execute(avg_q)
    cat_avgs = {row[0]: float(row[1]) for row in avg_result.all()}

    # Get this month's transactions
    txn_q = (
        select(Transaction)
        .where(and_(Transaction.date >= start, Transaction.date < end, Transaction.type == "expense"))
    )
    txn_result = await session.execute(txn_q)
    transactions = txn_result.scalars().all()

    anomalies = []
    for txn in transactions:
        avg = cat_avgs.get(txn.category_id, 0)
        if avg > 0 and txn.amount > avg * 2:
            anomalies.append({
                "transaction_id": txn.id,
                "amount": txn.amount,
                "average": round(avg, 2),
                "ratio": round(txn.amount / avg, 1),
                "description": txn.description,
                "date": txn.date.isoformat(),
            })

    return anomalies
