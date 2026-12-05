from datetime import datetime, time
from typing import Optional

from pydantic import BaseModel


class UserProfileBase(BaseModel):
    age_group: Optional[str] = None
    skin_type: Optional[str] = None
    primary_goal: Optional[str] = None
    occupation_type: Optional[str] = None
    work_start_time: Optional[time] = None
    work_end_time: Optional[time] = None


class UserProfileCreate(UserProfileBase):
    pass


class UserProfileUpdate(UserProfileBase):
    pass


class UserProfileResponse(UserProfileBase):
    profile_id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True