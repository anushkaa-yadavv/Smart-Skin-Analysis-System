from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel


class SkinAnalysisResponse(BaseModel):
    analysis_id: int
    user_id: int
    image_path: str
    prediction: Optional[str] = None
    confidence_score: Optional[Decimal] = None
    gradcam_path: Optional[str] = None
    image_quality_status: Optional[str] = None
    analysis_status: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class SkinAnalysisUpdate(BaseModel):
    prediction: Optional[str] = None
    confidence_score: Optional[Decimal] = None
    gradcam_path: Optional[str] = None
    image_quality_status: Optional[str] = None
    analysis_status: Optional[str] = None