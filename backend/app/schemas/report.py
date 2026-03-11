from pydantic import BaseModel


class SpendingReport(BaseModel):
    month: str
    total: float
    categories: list[dict]


class IncomeVsExpense(BaseModel):
    month: str
    income: float
    expense: float
    net: float


class CategoryTrend(BaseModel):
    category: str
    data: list[dict]


class NetWorthPoint(BaseModel):
    month: str
    assets: float
    liabilities: float
    net_worth: float


class SavingsRatePoint(BaseModel):
    month: str
    income: float
    expenses: float
    savings: float
    rate: float


class NetWorthHistory(BaseModel):
    history: list[NetWorthPoint]


class FinancialHealthScore(BaseModel):
    overall_score: float
    label: str
    sub_scores: dict
    improvements: list[str]
    narrative: str | None = None
