from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.home_remedy import HomeRemedy
from app.models.user_saved_remedy import UserSavedRemedy
from app.schemas.home_remedy import HomeRemedyResponse
from app.services.auth import get_current_user

router = APIRouter(
    prefix="/api/home-remedies",
    tags=["Home Remedies"]
)


def _attach_saved_flag(remedies, user_id, db):
    saved_ids = {
        row.remedy_id
        for row in db.query(UserSavedRemedy.remedy_id).filter(
            UserSavedRemedy.user_id == user_id
        ).all()
    }
    results = []
    for r in remedies:
        item = HomeRemedyResponse.model_validate(r)
        item.is_saved = r.remedy_id in saved_ids
        results.append(item)
    return results


@router.get("", response_model=List[HomeRemedyResponse])
def list_remedies(
    concern: Optional[str] = Query(None, description="Filter by skin concern"),
    match_my_skin_type: bool = Query(False, description="Only show remedies matching the user's saved skin type"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(HomeRemedy)

    if concern:
        query = query.filter(HomeRemedy.skin_concern.ilike(concern))

    if match_my_skin_type:
        profile = (
            db.query(UserProfile)
            .filter(UserProfile.user_id == current_user.user_id)
            .first()
        )
        if profile and profile.skin_type:
            query = query.filter(
                (HomeRemedy.skin_type.ilike(profile.skin_type)) | (HomeRemedy.skin_type.is_(None))
            )

    remedies = query.order_by(HomeRemedy.title).all()
    return _attach_saved_flag(remedies, current_user.user_id, db)


@router.get("/concerns", response_model=List[str])
def list_concerns(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    rows = db.query(HomeRemedy.skin_concern).distinct().order_by(HomeRemedy.skin_concern).all()
    return [r[0] for r in rows]


@router.get("/saved", response_model=List[HomeRemedyResponse])
def list_saved_remedies(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    remedies = (
        db.query(HomeRemedy)
        .join(UserSavedRemedy, UserSavedRemedy.remedy_id == HomeRemedy.remedy_id)
        .filter(UserSavedRemedy.user_id == current_user.user_id)
        .order_by(HomeRemedy.title)
        .all()
    )
    return _attach_saved_flag(remedies, current_user.user_id, db)


@router.post("/{remedy_id}/save", status_code=status.HTTP_201_CREATED)
def save_remedy(
    remedy_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    remedy = db.query(HomeRemedy).filter(HomeRemedy.remedy_id == remedy_id).first()
    if not remedy:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Remedy not found")

    existing = (
        db.query(UserSavedRemedy)
        .filter(
            UserSavedRemedy.user_id == current_user.user_id,
            UserSavedRemedy.remedy_id == remedy_id
        )
        .first()
    )
    if existing:
        return {"status": "already saved"}

    db.add(UserSavedRemedy(user_id=current_user.user_id, remedy_id=remedy_id))
    db.commit()
    return {"status": "saved"}


@router.delete("/{remedy_id}/save", status_code=status.HTTP_204_NO_CONTENT)
def unsave_remedy(
    remedy_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    saved = (
        db.query(UserSavedRemedy)
        .filter(
            UserSavedRemedy.user_id == current_user.user_id,
            UserSavedRemedy.remedy_id == remedy_id
        )
        .first()
    )
    if saved:
        db.delete(saved)
        db.commit()
    return None