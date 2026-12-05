from datetime import date as date_type
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.wellness_plan import WellnessPlan
from app.models.plan_step import PlanStep
from app.models.step_completion import StepCompletion
from app.schemas.plan_step import (
    PlanStepCreate,
    PlanStepResponse,
    StepCompletionResponse,
    StepCompletionUpdate,
)
from app.services.auth import get_current_user

router = APIRouter(prefix="/api/users/me", tags=["Plan Steps"])


def _get_owned_plan(plan_id: int, current_user: User, db: Session) -> WellnessPlan:
    plan = (
        db.query(WellnessPlan)
        .filter(WellnessPlan.plan_id == plan_id, WellnessPlan.user_id == current_user.user_id)
        .first()
    )
    if not plan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Wellness plan not found")
    return plan


def _get_owned_step(step_id: int, current_user: User, db: Session) -> PlanStep:
    step = (
        db.query(PlanStep)
        .join(WellnessPlan, WellnessPlan.plan_id == PlanStep.plan_id)
        .filter(PlanStep.step_id == step_id, WellnessPlan.user_id == current_user.user_id)
        .first()
    )
    if not step:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Step not found")
    return step


@router.get("/wellness-plans/{plan_id}/steps", response_model=List[PlanStepResponse])
def list_steps(
    plan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    _get_owned_plan(plan_id, current_user, db)
    return (
        db.query(PlanStep)
        .filter(PlanStep.plan_id == plan_id)
        .order_by(PlanStep.sort_order, PlanStep.step_id)
        .all()
    )


@router.post("/wellness-plans/{plan_id}/steps", response_model=PlanStepResponse, status_code=status.HTTP_201_CREATED)
def create_step(
    plan_id: int,
    data: PlanStepCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    _get_owned_plan(plan_id, current_user, db)
    max_order = (
        db.query(PlanStep)
        .filter(PlanStep.plan_id == plan_id)
        .count()
    )
    new_step = PlanStep(plan_id=plan_id, label=data.label, sort_order=max_order)
    db.add(new_step)
    db.commit()
    db.refresh(new_step)
    return new_step


@router.delete("/wellness-plans/{plan_id}/steps/{step_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_step(
    plan_id: int,
    step_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    _get_owned_plan(plan_id, current_user, db)
    step = _get_owned_step(step_id, current_user, db)
    db.delete(step)
    db.commit()
    return None


@router.get("/step-completions", response_model=List[StepCompletionResponse])
def list_step_completions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return (
        db.query(StepCompletion)
        .filter(StepCompletion.user_id == current_user.user_id)
        .all()
    )


@router.put("/steps/{step_id}/completions/{record_date}", response_model=StepCompletionResponse)
def set_step_completion(
    step_id: int,
    record_date: date_type,
    data: StepCompletionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    _get_owned_step(step_id, current_user, db)

    row = (
        db.query(StepCompletion)
        .filter(
            StepCompletion.step_id == step_id,
            StepCompletion.user_id == current_user.user_id,
            StepCompletion.record_date == record_date
        )
        .first()
    )

    if row:
        row.completed = data.completed
    else:
        row = StepCompletion(
            step_id=step_id,
            user_id=current_user.user_id,
            record_date=record_date,
            completed=data.completed
        )
        db.add(row)

    db.commit()
    db.refresh(row)
    return row