import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class TransactionCreate(BaseModel):
    date: datetime.date
    amount: float
    type: str
    category_id: Optional[int] = None
    account_id: int
    to_account_id: Optional[int] = None
    description: Optional[str] = None
    merchant: Optional[str] = None
    payment_method: Optional[str] = None
    tags: Optional[str] = None
    is_recurring: bool = False
    notes: Optional[str] = None


class TransactionUpdate(BaseModel):
    date: Optional[datetime.date] = None
    amount: Optional[float] = None
    type: Optional[str] = None
    category_id: Optional[int] = None
    account_id: Optional[int] = None
    to_account_id: Optional[int] = None
    description: Optional[str] = None
    merchant: Optional[str] = None
    payment_method: Optional[str] = None
    tags: Optional[str] = None
    is_recurring: Optional[bool] = None
    notes: Optional[str] = None


class TransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    date: datetime.date
    amount: float
    type: str
    category_id: Optional[int] = None
    account_id: int
    to_account_id: Optional[int] = None
    description: Optional[str] = None
    merchant: Optional[str] = None
    payment_method: Optional[str] = None
    tags: Optional[str] = None
    is_recurring: bool
    notes: Optional[str] = None
    created_at: datetime.datetime
    updated_at: Optional[datetime.datetime] = None
    category_name: Optional[str] = None
    account_name: Optional[str] = None


class TransactionFilter(BaseModel):
    page: int = 1
    limit: int = 20
    category_id: Optional[int] = None
    account_id: Optional[int] = None
    type: Optional[str] = None
    payment_method: Optional[str] = None
    start_date: Optional[datetime.date] = None
    end_date: Optional[datetime.date] = None
    search: Optional[str] = None
    is_recurring: Optional[bool] = None
