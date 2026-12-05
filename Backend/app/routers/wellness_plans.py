from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.wellness_plan import WellnessPlan
from app.schemas.wellness_plan import (
    WellnessPlanCreate,
    WellnessPlanUpdate,
    WellnessPlanResponse
)
from app.services.auth import get_current_user

router = APIRouter(
    prefix="/api/users/me/wellness-plans",
    tags=["Wellness Plans"]
)


def _get_owned_plan(
    plan_id: int,
    current_user: User,
    db: Session
) -> WellnessPlan:
    plan = (
        db.query(WellnessPlan)
        .filter(
            WellnessPlan.plan_id == plan_id,
            WellnessPlan.user_id == current_user.user_id
        )
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wellness plan not found"
        )

    return plan


@router.get("", response_model=List[WellnessPlanResponse])
def list_wellness_plans(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    plans = (
        db.query(WellnessPlan)
        .filter(WellnessPlan.user_id == current_user.user_id)
        .order_by(WellnessPlan.start_date.desc())
        .all()
    )

    return plans


@router.post(
    "",
    response_model=WellnessPlanResponse,
    status_code=status.HTTP_201_CREATED
)
def create_wellness_plan(
    plan_data: WellnessPlanCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_plan = WellnessPlan(
        user_id=current_user.user_id,
        **plan_data.model_dump()
    )

    db.add(new_plan)
    db.commit()
    db.refresh(new_plan)

    return new_plan


@router.get("/{plan_id}", response_model=WellnessPlanResponse)
def get_wellness_plan(
    plan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return _get_owned_plan(plan_id, current_user, db)


@router.put("/{plan_id}", response_model=WellnessPlanResponse)
def update_wellness_plan(
    plan_id: int,
    plan_data: WellnessPlanUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    plan = _get_owned_plan(plan_id, current_user, db)

    update_data = plan_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(plan, field, value)

    db.commit()
    db.refresh(plan)

    return plan


@router.delete("/{plan_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_wellness_plan(
    plan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    plan = _get_owned_plan(plan_id, current_user, db)

    db.delete(plan)
    db.commit()

    return None