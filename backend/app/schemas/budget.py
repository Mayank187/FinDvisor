
from datetime import datetime

from pydantic import BaseModel, ConfigDict, computed_field


class BudgetCreate(BaseModel):
    category_id: int
    month: str
    amount: float
    rollover: bool = False
    alert_threshold: int = 80


class BudgetUpdate(BaseModel):
    amount: float | None = None
    rollover: bool | None = None
    alert_threshold: int | None = None


class BudgetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int
    month: str
    amount: float
    spent: float
    rollover: bool
    alert_threshold: int
    created_at: datetime
    category_name: str | None = None

    @computed_field
    @property
    def remaining(self) -> float:
        return round(self.amount - self.spent, 2)

    @computed_field
    @property
    def percent_used(self) -> float:
        if self.amount == 0:
            return 0.0
        return round((self.spent / self.amount) * 100, 1)


class BudgetSummary(BaseModel):
    month: str
    total_budget: float
    total_spent: float
    remaining: float
    budgets: list[BudgetResponse]
