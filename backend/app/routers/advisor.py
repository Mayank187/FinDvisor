from __future__ import annotations

import json
import logging
import uuid

from fastapi import APIRouter, Depends, Request
from sqlalchemy import distinct, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.chat import ChatMessage
from app.schemas.chat import ChatHistoryResponse, ChatRequest, ChatResponse
from app.services.analytics import get_monthly_summary

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/advisor", tags=["AI Advisor"])


async def _get_financial_context(db: AsyncSession) -> dict:
    """Gather a lightweight financial snapshot for LLM context."""
    from datetime import date

    today = date.today()
    summary = await get_monthly_summary(db, today.year, today.month)

    from app.models.account import Account
    from app.models.goal import Goal
    from app.models.subscription import Subscription

    acc_result = await db.execute(select(Account))
    accounts = [
        {"name": a.name, "type": a.type, "balance": a.current_balance}
        for a in acc_result.scalars().all()
    ]

    goal_result = await db.execute(select(Goal).where(Goal.status == "active"))
    goals = [
        {"name": g.name, "target": g.target_amount, "current": g.current_amount, "monthly": g.monthly_contribution}
        for g in goal_result.scalars().all()
    ]

    sub_result = await db.execute(select(Subscription).where(Subscription.active == True))  # noqa: E712
    subs = [{"name": s.name, "amount": s.amount, "frequency": s.frequency} for s in sub_result.scalars().all()]

    return {
        "month": f"{today.year}-{today.month:02d}",
        "income": summary["income"],
        "expenses": summary["expenses"],
        "savings": summary["savings"],
        "savings_rate": summary["savings_rate"],
        "top_categories": summary["top_categories"],
        "accounts": accounts,
        "active_goals": goals,
        "active_subscriptions": subs,
    }


@router.post("/chat", response_model=ChatResponse)
async def chat(
    data: ChatRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    session_id = data.session_id or uuid.uuid4().hex[:12]

    # Save user message
    user_msg = ChatMessage(session_id=session_id, role="user", content=data.message)
    db.add(user_msg)
    await db.commit()

    # Get chat history
    history_result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at)
    )
    history = [{"role": m.role, "content": m.content} for m in history_result.scalars().all()]

    # Get financial context
    context = await _get_financial_context(db)

    # Call LLM
    try:
        llm = request.app.state.llm
        result = await llm.advisor_chat(data.message, context, history)
    except Exception:
        logger.exception("Advisor chat LLM error")
        result = {
            "reply": "I'm unable to connect to the AI service right now. Your financial data is available — please try again later.",
            "suggestions": ["What's my spending this month?", "How are my goals progressing?"],
        }

    # Save assistant message
    asst_msg = ChatMessage(
        session_id=session_id,
        role="assistant",
        content=result["reply"],
        data_json=json.dumps({"suggestions": result.get("suggestions", [])}),
    )
    db.add(asst_msg)
    await db.commit()

    return ChatResponse(
        reply=result["reply"],
        session_id=session_id,
        suggestions=result.get("suggestions", []),
    )


@router.get("/sessions")
async def list_sessions(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ChatMessage.session_id, func.max(ChatMessage.created_at).label("last"))
        .group_by(ChatMessage.session_id)
        .order_by(func.max(ChatMessage.created_at).desc())
    )
    sessions = []
    for row in result.all():
        # Get last message preview
        last_msg = await db.execute(
            select(ChatMessage.content)
            .where(ChatMessage.session_id == row[0])
            .order_by(ChatMessage.created_at.desc())
            .limit(1)
        )
        preview = last_msg.scalar_one_or_none() or ""
        sessions.append({
            "session_id": row[0],
            "last_activity": row[1].isoformat() if row[1] else None,
            "preview": preview[:100],
        })
    return sessions


@router.get("/sessions/{session_id}", response_model=ChatHistoryResponse)
async def get_session(session_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at)
    )
    messages = [{"role": m.role, "content": m.content} for m in result.scalars().all()]
    return ChatHistoryResponse(session_id=session_id, messages=messages)
