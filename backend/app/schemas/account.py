
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AccountCreate(BaseModel):
    name: str
    type: str
    institution: str | None = None
    opening_balance: float = 0
    notes: str | None = None
    include_in_net_worth: bool = True


class AccountUpdate(BaseModel):
    name: str | None = None
    type: str | None = None
    institution: str | None = None
    opening_balance: float | None = None
    current_balance: float | None = None
    notes: str | None = None
    include_in_net_worth: bool | None = None


class AccountResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    type: str
    institution: str | None = None
    opening_balance: float
    current_balance: float
    notes: str | None = None
    include_in_net_worth: bool
    created_at: datetime
    updated_at: datetime | None = None
