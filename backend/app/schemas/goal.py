
import math
from datetime import date as date_type
from datetime import datetime, timedelta

from pydantic import BaseModel, ConfigDict, computed_field


class GoalCreate(BaseModel):
    name: str
    target_amount: float
    current_amount: float = 0
    target_date: date_type | None = None
    monthly_contribution: float = 0
    priority: str = "medium"
    notes: str | None = None


class GoalUpdate(BaseModel):
    name: str | None = None
    target_amount: float | None = None
    current_amount: float | None = None
    target_date: date_type | None = None
    monthly_contribution: float | None = None
    priority: str | None = None
    status: str | None = None
    notes: str | None = None


class GoalResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    target_amount: float
    current_amount: float
    target_date: date_type | None = None
    monthly_contribution: float
    priority: str
    status: str
    notes: str | None = None
    created_at: datetime
    updated_at: datetime | None = None

    @computed_field
    @property
    def percent_complete(self) -> float:
        if self.target_amount == 0:
            return 100.0
        return round((self.current_amount / self.target_amount) * 100, 1)

    @computed_field
    @property
    def months_remaining(self) -> int | None:
        remaining = self.target_amount - self.current_amount
        if remaining <= 0:
            return 0
        if self.monthly_contribution <= 0:
            return None
        return math.ceil(remaining / self.monthly_contribution)

    @computed_field
    @property
    def on_track(self) -> bool:
        if self.target_date is None:
            return True
        mr = self.months_remaining
        if mr is None:
            return False
        if mr == 0:
            return True
        projected = date_type.today() + timedelta(days=mr * 30)
        return projected <= self.target_date
