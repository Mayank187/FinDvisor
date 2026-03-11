
from datetime import date as date_type
from datetime import datetime

from pydantic import BaseModel, ConfigDict, computed_field


class InvestmentCreate(BaseModel):
    name: str
    type: str
    invested_amount: float = 0
    current_value: float = 0
    monthly_contribution: float = 0
    goal_id: int | None = None
    notes: str | None = None


class InvestmentUpdate(BaseModel):
    name: str | None = None
    type: str | None = None
    invested_amount: float | None = None
    current_value: float | None = None
    monthly_contribution: float | None = None
    goal_id: int | None = None
    notes: str | None = None
    last_updated: date_type | None = None


class InvestmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    type: str
    invested_amount: float
    current_value: float
    monthly_contribution: float
    goal_id: int | None = None
    notes: str | None = None
    last_updated: date_type | None = None
    created_at: datetime
    updated_at: datetime | None = None
    goal_name: str | None = None

    @computed_field
    @property
    def return_percent(self) -> float:
        if self.invested_amount == 0:
            return 0.0
        return round(((self.current_value - self.invested_amount) / self.invested_amount) * 100, 2)


class InvestmentSummary(BaseModel):
    total_invested: float
    total_current_value: float
    total_return: float
    overall_return_percent: float
    allocation: list[dict]
