
from datetime import date as date_type
from datetime import datetime

from pydantic import BaseModel, ConfigDict, computed_field


class SubscriptionCreate(BaseModel):
    name: str
    amount: float
    frequency: str
    category_id: int | None = None
    account_id: int | None = None
    next_due_date: date_type | None = None
    autopay: bool = False
    notes: str | None = None


class SubscriptionUpdate(BaseModel):
    name: str | None = None
    amount: float | None = None
    frequency: str | None = None
    category_id: int | None = None
    account_id: int | None = None
    next_due_date: date_type | None = None
    autopay: bool | None = None
    active: bool | None = None
    notes: str | None = None


class SubscriptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    amount: float
    frequency: str
    category_id: int | None = None
    account_id: int | None = None
    next_due_date: date_type | None = None
    autopay: bool
    active: bool
    notes: str | None = None
    created_at: datetime
    category_name: str | None = None

    @computed_field
    @property
    def yearly_cost(self) -> float:
        multipliers = {"monthly": 12, "quarterly": 4, "yearly": 1}
        return round(self.amount * multipliers.get(self.frequency, 12), 2)
