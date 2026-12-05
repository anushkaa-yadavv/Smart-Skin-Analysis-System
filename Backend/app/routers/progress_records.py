from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.progress_record import ProgressRecord
from app.schemas.progress_record import (
    ProgressRecordCreate,
    ProgressRecordUpdate,
    ProgressRecordResponse
)
from app.services.auth import get_current_user

router = APIRouter(
    prefix="/api/users/me/progress-records",
    tags=["Progress Records"]
)


def _get_owned_record(
    progress_id: int,
    current_user: User,
    db: Session
) -> ProgressRecord:
    record = (
        db.query(ProgressRecord)
        .filter(
            ProgressRecord.progress_id == progress_id,
            ProgressRecord.user_id == current_user.user_id
        )
        .first()
    )

    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Progress record not found"
        )

    return record


@router.get("", response_model=List[ProgressRecordResponse])
def list_progress_records(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    records = (
        db.query(ProgressRecord)
        .filter(ProgressRecord.user_id == current_user.user_id)
        .order_by(ProgressRecord.record_date.desc())
        .all()
    )

    return records


@router.post(
    "",
    response_model=ProgressRecordResponse,
    status_code=status.HTTP_201_CREATED
)
def create_progress_record(
    data: ProgressRecordCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_record = ProgressRecord(
        user_id=current_user.user_id,
        **data.model_dump()
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


@router.get("/{progress_id}", response_model=ProgressRecordResponse)
def get_progress_record(
    progress_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return _get_owned_record(progress_id, current_user, db)


@router.put("/{progress_id}", response_model=ProgressRecordResponse)
def update_progress_record(
    progress_id: int,
    data: ProgressRecordUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    record = _get_owned_record(progress_id, current_user, db)

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(record, field, value)

    db.commit()
    db.refresh(record)

    return record


@router.delete("/{progress_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_progress_record(
    progress_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    record = _get_owned_record(progress_id, current_user, db)

    db.delete(record)
    db.commit()

    return None