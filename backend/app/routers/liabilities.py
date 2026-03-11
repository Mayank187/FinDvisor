from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.liability import Liability
from app.schemas.liability import LiabilityCreate, LiabilityResponse, LiabilityUpdate

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/liabilities", tags=["liabilities"])


@router.get("", response_model=list[LiabilityResponse])
async def list_liabilities(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Liability).order_by(Liability.due_date))
    return result.scalars().all()


@router.post("", response_model=LiabilityResponse, status_code=201)
async def create_liability(data: LiabilityCreate, db: AsyncSession = Depends(get_db)):
    liability = Liability(**data.model_dump())
    db.add(liability)
    await db.commit()
    await db.refresh(liability)
    logger.info("Created liability: %s (₹%s)", liability.name, liability.principal)
    return liability


@router.put("/{lid}", response_model=LiabilityResponse)
async def update_liability(lid: int, data: LiabilityUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Liability).where(Liability.id == lid))
    liability = result.scalar_one_or_none()
    if not liability:
        raise HTTPException(status_code=404, detail="Liability not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(liability, key, value)
    await db.commit()
    await db.refresh(liability)
    return liability


@router.delete("/{lid}", status_code=204)
async def delete_liability(lid: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Liability).where(Liability.id == lid))
    liability = result.scalar_one_or_none()
    if not liability:
        raise HTTPException(status_code=404, detail="Liability not found")
    await db.delete(liability)
    await db.commit()
