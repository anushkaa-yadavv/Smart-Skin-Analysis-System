from datetime import date
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel


class RoutineAdherenceBase(BaseModel):
    plan_id: int
    record_date: date
    skincare_completed: Optional[bool] = False
    hydration_completed: Optional[bool] = False
    sleep_target_met: Optional[bool] = False
    activity_completed: Optional[bool] = False
    overall_score: Optional[Decimal] = None


class RoutineAdherenceCreate(RoutineAdherenceBase):
    pass


class RoutineAdherenceUpdate(BaseModel):
    skincare_completed: Optional[bool] = None
    hydration_completed: Optional[bool] = None
    sleep_target_met: Optional[bool] = None
    activity_completed: Optional[bool] = None
    overall_score: Optional[Decimal] = None


class RoutineAdherenceResponse(RoutineAdherenceBase):
    adherence_id: int
    user_id: int

    class Config:
        from_attributes = True