
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class CategoryCreate(BaseModel):
    name: str
    type: str
    icon: str | None = None
    color: str | None = None
    parent_id: int | None = None


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    type: str
    icon: str | None = None
    color: str | None = None
    parent_id: int | None = None
    is_system: bool
    created_at: datetime
    children_count: int = 0
