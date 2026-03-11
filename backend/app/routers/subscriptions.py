from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.category import Category
from app.models.subscription import Subscription
from app.schemas.subscription import SubscriptionCreate, SubscriptionResponse, SubscriptionUpdate

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/subscriptions", tags=["subscriptions"])


@router.get("", response_model=list[SubscriptionResponse])
async def list_subscriptions(
    active: bool | None = None,
    db: AsyncSession = Depends(get_db),
):
    q = select(Subscription).order_by(Subscription.next_due_date)
    if active is not None:
        q = q.where(Subscription.active == active)
    result = await db.execute(q)
    subs = result.scalars().all()
    items = []
    for sub in subs:
        resp = SubscriptionResponse.model_validate(sub)
        if sub.category_id:
            cat_r = await db.execute(select(Category.name).where(Category.id == sub.category_id))
            resp.category_name = cat_r.scalar_one_or_none()
        items.append(resp)
    return items


@router.post("", response_model=SubscriptionResponse, status_code=201)
async def create_subscription(data: SubscriptionCreate, db: AsyncSession = Depends(get_db)):
    sub = Subscription(**data.model_dump())
    db.add(sub)
    await db.commit()
    await db.refresh(sub)
    logger.info("Created subscription: %s (₹%s/%s)", sub.name, sub.amount, sub.frequency)
    return sub


@router.put("/{sub_id}", response_model=SubscriptionResponse)
async def update_subscription(sub_id: int, data: SubscriptionUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Subscription).where(Subscription.id == sub_id))
    sub = result.scalar_one_or_none()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(sub, key, value)
    await db.commit()
    await db.refresh(sub)
    return sub


@router.delete("/{sub_id}", status_code=204)
async def delete_subscription(sub_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Subscription).where(Subscription.id == sub_id))
    sub = result.scalar_one_or_none()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    await db.delete(sub)
    await db.commit()
