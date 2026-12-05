from datetime import date, datetime
from pydantic import BaseModel


class PlanStepCreate(BaseModel):
    label: str


class PlanStepResponse(BaseModel):
    step_id: int
    plan_id: int
    label: str
    sort_order: int
    created_at: datetime

    class Config:
        from_attributes = True


class StepCompletionResponse(BaseModel):
    completion_id: int
    step_id: int
    user_id: int
    record_date: date
    completed: bool

    class Config:
        from_attributes = True


class StepCompletionUpdate(BaseModel):
    completed: bool