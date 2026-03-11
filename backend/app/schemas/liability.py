
import math
from datetime import date as date_type
from datetime import datetime

from pydantic import BaseModel, ConfigDict, computed_field


class LiabilityCreate(BaseModel):
    name: str
    type: str
    principal: float
    interest_rate: float
    tenure_months: int
    emi: float
    start_date: date_type | None = None
    due_date: date_type | None = None
    outstanding_balance: float
    account_id: int | None = None
    notes: str | None = None


class LiabilityUpdate(BaseModel):
    name: str | None = None
    type: str | None = None
    principal: float | None = None
    interest_rate: float | None = None
    tenure_months: int | None = None
    emi: float | None = None
    start_date: date_type | None = None
    due_date: date_type | None = None
    outstanding_balance: float | None = None
    account_id: int | None = None
    notes: str | None = None


class LiabilityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    type: str
    principal: float
    interest_rate: float
    tenure_months: int
    emi: float
    start_date: date_type | None = None
    due_date: date_type | None = None
    outstanding_balance: float
    account_id: int | None = None
    notes: str | None = None
    created_at: datetime
    updated_at: datetime | None = None

    @computed_field
    @property
    def total_interest(self) -> float:
        return round((self.emi * self.tenure_months) - self.principal, 2)

    @computed_field
    @property
    def remaining_months(self) -> int:
        if self.emi <= 0:
            return 0
        return math.ceil(self.outstanding_balance / self.emi)

    @computed_field
    @property
    def total_paid(self) -> float:
        return round(self.principal - self.outstanding_balance, 2)
