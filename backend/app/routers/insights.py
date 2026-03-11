from __future__ import annotations

import json
import logging
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.insight import Insight
from app.services.analytics import get_monthly_summary

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/insights", tags=["insights"])


@router.get("")
async def list_insights(
    type: str | None = None,
    is_read: bool | None = None,
    db: AsyncSession = Depends(get_db),
):
    q = select(Insight).order_by(Insight.created_at.desc())
    if type:
        q = q.where(Insight.type == type)
    if is_read is not None:
        q = q.where(Insight.is_read == is_read)
    result = await db.execute(q)
    return result.scalars().all()


@router.post("/generate")
async def generate_insights(
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    today = date.today()
    summary = await get_monthly_summary(db, today.year, today.month)

    # Try LLM-based insights
    try:
        llm = request.app.state.llm
        insights_data = await llm.generate_insights(summary)
    except Exception:
        insights_data = None

    if not insights_data:
        # Deterministic fallback insights
        insights_data = []
        if summary["savings_rate"] < 10:
            insights_data.append({
                "type": "budget_warning",
                "title": "Low savings rate this month",
                "content": f"Your savings rate is {summary['savings_rate']}%. Aim for at least 20% to build financial security.",
                "severity": "warning",
            })
        if summary["expenses"] > summary["income"] * 0.9:
            insights_data.append({
                "type": "budget_warning",
                "title": "Expenses nearing income",
                "content": f"You've spent ₹{summary['expenses']:,.0f} against ₹{summary['income']:,.0f} income this month.",
                "severity": "alert",
            })
        if summary["top_categories"]:
            top = summary["top_categories"][0]
            insights_data.append({
                "type": "general",
                "title": f"Top spending: {top['name']}",
                "content": f"Your highest expense category this month is {top['name']} at ₹{top['amount']:,.0f}.",
                "severity": "info",
            })

    # Save to DB
    created = []
    for item in insights_data:
        insight = Insight(
            type=item.get("type", "general"),
            title=item.get("title", "Insight"),
            content=item.get("content", ""),
            severity=item.get("severity", "info"),
        )
        db.add(insight)
        created.append(insight)

    await db.commit()
    for i in created:
        await db.refresh(i)

    logger.info("Generated %d insights", len(created))
    return {"generated": len(created), "insights": created}


@router.put("/{insight_id}/read")
async def mark_read(insight_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Insight).where(Insight.id == insight_id))
    insight = result.scalar_one_or_none()
    if not insight:
        raise HTTPException(status_code=404, detail="Insight not found")
    insight.is_read = True
    await db.commit()
    return {"message": "Marked as read"}
