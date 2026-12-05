from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel


class LifestyleRecordBase(BaseModel):
    record_date: date
    sleep_hours: Optional[Decimal] = None
    water_intake_ml: Optional[int] = None
    activity_type: Optional[str] = None
    activity_duration_min: Optional[int] = None
    skincare_adherence: Optional[Decimal] = None
    notes: Optional[str] = None


class LifestyleRecordCreate(LifestyleRecordBase):
    pass


class LifestyleRecordUpdate(BaseModel):
    record_date: Optional[date] = None
    sleep_hours: Optional[Decimal] = None
    water_intake_ml: Optional[int] = None
    activity_type: Optional[str] = None
    activity_duration_min: Optional[int] = None
    skincare_adherence: Optional[Decimal] = None
    notes: Optional[str] = None


class LifestyleRecordResponse(LifestyleRecordBase):
    lifestyle_id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True
        