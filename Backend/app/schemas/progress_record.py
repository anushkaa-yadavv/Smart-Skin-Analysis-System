from datetime import date
from decimal import Decimal
from typing import Optional, Dict, Any

from pydantic import BaseModel


class ProgressRecordBase(BaseModel):
    analysis_id: Optional[int] = None
    record_date: date
    skin_indicators: Optional[Dict[str, Any]] = None
    routine_adherence: Optional[Decimal] = None
    sleep_average: Optional[Decimal] = None
    water_average: Optional[Decimal] = None
    activity_summary: Optional[str] = None
    comparison_notes: Optional[str] = None


class ProgressRecordCreate(ProgressRecordBase):
    pass


class ProgressRecordUpdate(BaseModel):
    skin_indicators: Optional[Dict[str, Any]] = None
    routine_adherence: Optional[Decimal] = None
    sleep_average: Optional[Decimal] = None
    water_average: Optional[Decimal] = None
    activity_summary: Optional[str] = None
    comparison_notes: Optional[str] = None


class ProgressRecordResponse(ProgressRecordBase):
    progress_id: int
    user_id: int

    class Config:
        from_attributes = True