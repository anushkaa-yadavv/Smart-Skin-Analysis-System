from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel


class WellnessPlanBase(BaseModel):
    title: str
    start_date: date
    end_date: Optional[date] = None
    status: Optional[str] = "ACTIVE"


class WellnessPlanCreate(WellnessPlanBase):
    pass


class WellnessPlanUpdate(BaseModel):
    title: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    status: Optional[str] = None


class WellnessPlanResponse(WellnessPlanBase):
    plan_id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True