from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.lifestyle_record import LifestyleRecord
from app.schemas.lifestyle_record import (
    LifestyleRecordCreate,
    LifestyleRecordUpdate,
    LifestyleRecordResponse
)
from app.services.auth import get_current_user

router = APIRouter(
    prefix="/api/users/me/lifestyle-records",
    tags=["Lifestyle Records"]
)


def _get_owned_record(
    lifestyle_id: int,
    current_user: User,
    db: Session
) -> LifestyleRecord:
    record = (
        db.query(LifestyleRecord)
        .filter(
            LifestyleRecord.lifestyle_id == lifestyle_id,
            LifestyleRecord.user_id == current_user.user_id
        )
        .first()
    )

    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lifestyle record not found"
        )

    return record


@router.get("", response_model=List[LifestyleRecordResponse])
def list_lifestyle_records(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    records = (
        db.query(LifestyleRecord)
        .filter(LifestyleRecord.user_id == current_user.user_id)
        .order_by(LifestyleRecord.record_date.desc())
        .all()
    )

    return records


@router.post(
    "",
    response_model=LifestyleRecordResponse,
    status_code=status.HTTP_201_CREATED
)
def create_lifestyle_record(
    record_data: LifestyleRecordCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_record = LifestyleRecord(
        user_id=current_user.user_id,
        **record_data.model_dump()
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


@router.get("/{lifestyle_id}", response_model=LifestyleRecordResponse)
def get_lifestyle_record(
    lifestyle_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return _get_owned_record(lifestyle_id, current_user, db)


@router.put("/{lifestyle_id}", response_model=LifestyleRecordResponse)
def update_lifestyle_record(
    lifestyle_id: int,
    record_data: LifestyleRecordUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    record = _get_owned_record(lifestyle_id, current_user, db)

    update_data = record_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(record, field, value)

    db.commit()
    db.refresh(record)

    return record


@router.delete("/{lifestyle_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_lifestyle_record(
    lifestyle_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    record = _get_owned_record(lifestyle_id, current_user, db)

    db.delete(record)
    db.commit()

    return None