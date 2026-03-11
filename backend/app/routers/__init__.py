from fastapi import APIRouter

from app.routers.accounts import router as accounts_router
from app.routers.advisor import router as advisor_router
from app.routers.budgets import router as budgets_router
from app.routers.categories import router as categories_router
from app.routers.dashboard import router as dashboard_router
from app.routers.goals import router as goals_router
from app.routers.health import router as health_router
from app.routers.import_export import router as import_export_router
from app.routers.insights import router as insights_router
from app.routers.investments import router as investments_router
from app.routers.liabilities import router as liabilities_router
from app.routers.reports import router as reports_router
from app.routers.settings import router as settings_router
from app.routers.subscriptions import router as subscriptions_router
from app.routers.transactions import router as transactions_router

api_router = APIRouter()
api_router.include_router(accounts_router)
api_router.include_router(advisor_router)
api_router.include_router(budgets_router)
api_router.include_router(categories_router)
api_router.include_router(dashboard_router)
api_router.include_router(goals_router)
api_router.include_router(health_router)
api_router.include_router(import_export_router)
api_router.include_router(insights_router)
api_router.include_router(investments_router)
api_router.include_router(liabilities_router)
api_router.include_router(reports_router)
api_router.include_router(settings_router)
api_router.include_router(subscriptions_router)
api_router.include_router(transactions_router)
