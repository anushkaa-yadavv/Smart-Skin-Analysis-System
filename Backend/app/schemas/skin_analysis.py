
from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, computed_field


class SkinAnalysisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    analysis_id: int
    user_id: int
    image_path: str

    prediction: Optional[str] = None
    confidence_score: Optional[Decimal] = None
    class_scores: Optional[dict[str, float]] = None

    @computed_field
    @property
    def model_score_percent(self) -> Optional[float]:
        if self.confidence_score is None:
            return None
        return round(float(self.confidence_score) * 100, 2)

    gradcam_path: Optional[str] = None
    image_quality_status: Optional[str] = None
    analysis_status: Optional[str] = None
    created_at: datetime


class SkinAnalysisUpdate(BaseModel):
    prediction: Optional[str] = None
    confidence_score: Optional[Decimal] = None
    gradcam_path: Optional[str] = None
    image_quality_status: Optional[str] = None
    analysis_status: Optional[str] = None
