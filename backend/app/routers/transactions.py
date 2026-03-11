import logging
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.account import Account
from app.models.category import Category
from app.models.transaction import Transaction
from app.schemas.common import PaginatedResponse
from app.schemas.transaction import TransactionCreate, TransactionResponse, TransactionUpdate

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/transactions", tags=["transactions"])


@router.get("", response_model=PaginatedResponse[TransactionResponse])
async def list_transactions(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    category_id: int | None = None,
    account_id: int | None = None,
    type: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    search: str | None = None,
    sort_by: str = "date",
    sort_order: str = "desc",
    db: AsyncSession = Depends(get_db),
):
    q = select(Transaction)
    count_q = select(func.count()).select_from(Transaction)

    filters = []
    if category_id:
        filters.append(Transaction.category_id == category_id)
    if account_id:
        filters.append(Transaction.account_id == account_id)
    if type:
        filters.append(Transaction.type == type)
    if start_date:
        filters.append(Transaction.date >= start_date)
    if end_date:
        filters.append(Transaction.date <= end_date)
    if search:
        filters.append(
            Transaction.description.ilike(f"%{search}%")
            | Transaction.merchant.ilike(f"%{search}%")
        )

    if filters:
        q = q.where(and_(*filters))
        count_q = count_q.where(and_(*filters))

    # Sort
    sort_col = getattr(Transaction, sort_by, Transaction.date)
    if sort_order == "asc":
        q = q.order_by(sort_col.asc())
    else:
        q = q.order_by(sort_col.desc())

    # Count
    total_result = await db.execute(count_q)
    total = total_result.scalar()

    # Paginate
    offset = (page - 1) * limit
    q = q.offset(offset).limit(limit)
    result = await db.execute(q)
    transactions = result.scalars().all()

    # Enrich with names
    items = []
    for txn in transactions:
        resp = TransactionResponse.model_validate(txn)
        if txn.category_id:
            cat_result = await db.execute(select(Category.name).where(Category.id == txn.category_id))
            resp.category_name = cat_result.scalar_one_or_none()
        if txn.account_id:
            acc_result = await db.execute(select(Account.name).where(Account.id == txn.account_id))
            resp.account_name = acc_result.scalar_one_or_none()
        items.append(resp)

    pages = (total + limit - 1) // limit if total else 0
    return PaginatedResponse(items=items, total=total, page=page, limit=limit, pages=pages)


@router.post("", response_model=TransactionResponse, status_code=201)
async def create_transaction(data: TransactionCreate, db: AsyncSession = Depends(get_db)):
    txn = Transaction(**data.model_dump())
    db.add(txn)

    # Update account balance
    if data.account_id:
        acc_result = await db.execute(select(Account).where(Account.id == data.account_id))
        account = acc_result.scalar_one_or_none()
        if account:
            if data.type == "expense":
                account.current_balance -= data.amount
            elif data.type == "income":
                account.current_balance += data.amount
            elif data.type == "transfer" and data.to_account_id:
                account.current_balance -= data.amount
                to_acc_result = await db.execute(select(Account).where(Account.id == data.to_account_id))
                to_account = to_acc_result.scalar_one_or_none()
                if to_account:
                    to_account.current_balance += data.amount

    await db.commit()
    await db.refresh(txn)
    logger.info("Created transaction: %s, amount: %s", txn.description, txn.amount)
    return txn


@router.get("/{transaction_id}", response_model=TransactionResponse)
async def get_transaction(transaction_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Transaction).where(Transaction.id == transaction_id))
    txn = result.scalar_one_or_none()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    resp = TransactionResponse.model_validate(txn)
    if txn.category_id:
        cat_result = await db.execute(select(Category.name).where(Category.id == txn.category_id))
        resp.category_name = cat_result.scalar_one_or_none()
    if txn.account_id:
        acc_result = await db.execute(select(Account.name).where(Account.id == txn.account_id))
        resp.account_name = acc_result.scalar_one_or_none()
    return resp


@router.put("/{transaction_id}", response_model=TransactionResponse)
async def update_transaction(transaction_id: int, data: TransactionUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Transaction).where(Transaction.id == transaction_id))
    txn = result.scalar_one_or_none()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")

    old_amount = txn.amount
    old_type = txn.type
    old_account_id = txn.account_id

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(txn, key, value)

    # Revert old balance impact and apply new
    if old_account_id:
        acc_result = await db.execute(select(Account).where(Account.id == old_account_id))
        account = acc_result.scalar_one_or_none()
        if account:
            if old_type == "expense":
                account.current_balance += old_amount
            elif old_type == "income":
                account.current_balance -= old_amount

    if txn.account_id:
        acc_result = await db.execute(select(Account).where(Account.id == txn.account_id))
        account = acc_result.scalar_one_or_none()
        if account:
            if txn.type == "expense":
                account.current_balance -= txn.amount
            elif txn.type == "income":
                account.current_balance += txn.amount

    await db.commit()
    await db.refresh(txn)
    return txn


@router.delete("/{transaction_id}", status_code=204)
async def delete_transaction(transaction_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Transaction).where(Transaction.id == transaction_id))
    txn = result.scalar_one_or_none()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")

    # Revert account balance
    if txn.account_id:
        acc_result = await db.execute(select(Account).where(Account.id == txn.account_id))
        account = acc_result.scalar_one_or_none()
        if account:
            if txn.type == "expense":
                account.current_balance += txn.amount
            elif txn.type == "income":
                account.current_balance -= txn.amount
            elif txn.type == "transfer" and txn.to_account_id:
                account.current_balance += txn.amount
                to_acc_result = await db.execute(select(Account).where(Account.id == txn.to_account_id))
                to_account = to_acc_result.scalar_one_or_none()
                if to_account:
                    to_account.current_balance -= txn.amount

    await db.delete(txn)
    await db.commit()
