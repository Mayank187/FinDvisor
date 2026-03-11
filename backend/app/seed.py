import logging

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.account import Account
from app.models.category import Category

logger = logging.getLogger(__name__)

EXPENSE_CATEGORIES = [
    "Food & Dining",
    "Groceries",
    "Transport",
    "Fuel",
    "Rent",
    "Utilities",
    "Electricity",
    "Water",
    "Gas",
    "Mobile & Internet",
    "Entertainment",
    "Shopping",
    "Health & Medical",
    "Education",
    "Personal Care",
    "Clothing",
    "Home & Maintenance",
    "Travel",
    "Gifts & Donations",
    "Insurance",
    "EMI Payments",
    "Investments",
    "Taxes",
    "Miscellaneous",
]

INCOME_CATEGORIES = [
    "Salary",
    "Freelance",
    "Bonus",
    "Reimbursement",
    "Interest",
    "Dividends",
    "Rental Income",
    "Gifts",
    "Other Income",
]

UTILITY_SUBCATEGORIES = {"Electricity", "Water", "Gas"}


async def seed_database(session: AsyncSession) -> None:
    result = await session.execute(select(func.count()).select_from(Category))
    count = result.scalar()
    if count and count > 0:
        logger.info("Database already seeded, skipping.")
        return

    logger.info("Seeding default categories and accounts...")

    # Create Utilities parent first
    utilities_cat = Category(name="Utilities", type="expense", is_system=True)
    session.add(utilities_cat)
    await session.flush()

    for name in EXPENSE_CATEGORIES:
        if name == "Utilities":
            continue
        parent_id = utilities_cat.id if name in UTILITY_SUBCATEGORIES else None
        cat = Category(name=name, type="expense", is_system=True, parent_id=parent_id)
        session.add(cat)

    for name in INCOME_CATEGORIES:
        cat = Category(name=name, type="income", is_system=True)
        session.add(cat)

    # Default accounts
    session.add(Account(name="Cash Wallet", type="cash", current_balance=0, opening_balance=0))
    session.add(Account(name="Primary Savings", type="savings", current_balance=0, opening_balance=0))

    await session.commit()
    logger.info("Seeding complete.")
