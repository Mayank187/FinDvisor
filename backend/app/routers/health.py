from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database import get_db
from app.schemas.report import FinancialHealthScore
from app.services.scoring import calculate_financial_health_score

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/health", tags=["health"])


@router.get("")
async def health_check(request: Request):
    settings = get_settings()
    ollama_ok = False
    try:
        ollama_ok = await request.app.state.llm.client.health_check()
    except Exception:
        pass
    return {
        "status": "ok",
        "database": "connected",
        "ollama": "connected" if ollama_ok else "unavailable",
        "model": settings.OLLAMA_MODEL,
    }


@router.get("/financial-score", response_model=FinancialHealthScore)
async def financial_score(
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    score_data = await calculate_financial_health_score(db)

    # Try LLM interpretation
    narrative = None
    try:
        llm = request.app.state.llm
        narrative = await llm.financial_score_interpretation(score_data)
    except Exception:
        pass

    return FinancialHealthScore(
        overall_score=score_data["overall_score"],
        label=score_data["label"],
        sub_scores=score_data["sub_scores"],
        improvements=score_data["improvements"],
        narrative=narrative,
    )
