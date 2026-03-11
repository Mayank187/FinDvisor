from __future__ import annotations

import logging

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.settings import Setting

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/settings", tags=["settings"])

DEFAULT_SETTINGS = {
    "currency": "INR",
    "currency_symbol": "₹",
    "date_format": "DD MMM YYYY",
    "theme": "dark",
}


@router.get("")
async def get_settings_route(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Setting))
    settings = {s.key: s.value for s in result.scalars().all()}
    # Fill defaults
    for k, v in DEFAULT_SETTINGS.items():
        if k not in settings:
            settings[k] = v
    return settings


@router.put("")
async def update_settings(data: dict, db: AsyncSession = Depends(get_db)):
    for key, value in data.items():
        result = await db.execute(select(Setting).where(Setting.key == key))
        setting = result.scalar_one_or_none()
        if setting:
            setting.value = str(value)
        else:
            db.add(Setting(key=key, value=str(value)))
    await db.commit()
    logger.info("Settings updated: %s", list(data.keys()))
    return {"message": "Settings updated"}
