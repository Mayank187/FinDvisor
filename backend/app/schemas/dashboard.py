from pydantic import BaseModel


class BudgetSummaryItem(BaseModel):
    used: float
    total: float


class TopCategory(BaseModel):
    name: str
    amount: float
    percentage: float


class UpcomingBill(BaseModel):
    name: str
    amount: float
    due_date: str
    days_until_due: int


class GoalProgress(BaseModel):
    name: str
    target: float
    current: float
    percentage: float


class RecentTransaction(BaseModel):
    id: int
    date: str
    amount: float
    type: str
    description: str | None = None
    category_name: str | None = None


class DashboardResponse(BaseModel):
    total_balance: float
    month_income: float
    month_expenses: float
    month_savings: float
    savings_rate: float
    budget_summary: BudgetSummaryItem
    top_categories: list[TopCategory]
    upcoming_bills: list[UpcomingBill]
    goal_progress: list[GoalProgress]
    net_worth: float
    monthly_burn: float
    recent_transactions: list[RecentTransaction]
    ai_summary: str | None = None
