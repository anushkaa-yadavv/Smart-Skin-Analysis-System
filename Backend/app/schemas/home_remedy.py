from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class HomeRemedyResponse(BaseModel):
    remedy_id: int
    title: str
    image_filename: Optional[str] = None
    skin_concern: str
    skin_type: Optional[str] = None
    description: str
    ingredients: str
    steps: str
    caution_note: Optional[str] = None
    created_at: datetime
    is_saved: bool = False

    class Config:
        from_attributes = True