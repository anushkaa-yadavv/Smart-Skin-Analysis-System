from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.wellness_plan import WellnessPlan
from app.models.routine_adherence import RoutineAdherence
from app.schemas.routine_adherence import (
    RoutineAdherenceCreate,
    RoutineAdherenceUpdate,
    RoutineAdherenceResponse
)
from app.services.auth import get_current_user

router = APIRouter(
    prefix="/api/users/me/routine-adherence",
    tags=["Routine Adherence"]
)


def _get_owned_record(
    adherence_id: int,
    current_user: User,
    db: Session
) -> RoutineAdherence:
    record = (
        db.query(RoutineAdherence)
        .filter(
            RoutineAdherence.adherence_id == adherence_id,
            RoutineAdherence.user_id == current_user.user_id
        )
        .first()
    )

    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Adherence record not found"
        )

    return record


@router.get("", response_model=List[RoutineAdherenceResponse])
def list_adherence(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    records = (
        db.query(RoutineAdherence)
        .filter(RoutineAdherence.user_id == current_user.user_id)
        .order_by(RoutineAdherence.record_date.desc())
        .all()
    )

    return records


@router.post(
    "",
    response_model=RoutineAdherenceResponse,
    status_code=status.HTTP_201_CREATED
)
def create_adherence(
    data: RoutineAdherenceCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    plan = (
        db.query(WellnessPlan)
        .filter(
            WellnessPlan.plan_id == data.plan_id,
            WellnessPlan.user_id == current_user.user_id
        )
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wellness plan not found for this user"
        )

    new_record = RoutineAdherence(
        user_id=current_user.user_id,
        **data.model_dump()
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


@router.get("/{adherence_id}", response_model=RoutineAdherenceResponse)
def get_adherence(
    adherence_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return _get_owned_record(adherence_id, current_user, db)


@router.put("/{adherence_id}", response_model=RoutineAdherenceResponse)
def update_adherence(
    adherence_id: int,
    data: RoutineAdherenceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    record = _get_owned_record(adherence_id, current_user, db)

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(record, field, value)

    db.commit()
    db.refresh(record)

    return record


@router.delete("/{adherence_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_adherence(
    adherence_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    record = _get_owned_record(adherence_id, current_user, db)

    db.delete(record)
    db.commit()

    return None