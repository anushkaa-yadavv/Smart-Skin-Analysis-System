import os
import uuid
from typing import List

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.skin_analysis import SkinAnalysis
from app.schemas.skin_analysis import SkinAnalysisResponse, SkinAnalysisUpdate
from app.services.auth import get_current_user

router = APIRouter(
    prefix="/api/users/me/skin-analyses",
    tags=["Skin Analyses"]
)

UPLOAD_ROOT = "uploads/skin_analyses"
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


def _get_owned_analysis(
    analysis_id: int,
    current_user: User,
    db: Session
) -> SkinAnalysis:
    analysis = (
        db.query(SkinAnalysis)
        .filter(
            SkinAnalysis.analysis_id == analysis_id,
            SkinAnalysis.user_id == current_user.user_id
        )
        .first()
    )

    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skin analysis not found"
        )

    return analysis


@router.get("", response_model=List[SkinAnalysisResponse])
def list_skin_analyses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analyses = (
        db.query(SkinAnalysis)
        .filter(SkinAnalysis.user_id == current_user.user_id)
        .order_by(SkinAnalysis.created_at.desc())
        .all()
    )

    return analyses


@router.post(
    "",
    response_model=SkinAnalysisResponse,
    status_code=status.HTTP_201_CREATED
)
async def upload_skin_analysis(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPEG, PNG, or WEBP images are allowed"
        )

    contents = await file.read()

    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image must be under 10 MB"
        )

    user_dir = os.path.join(UPLOAD_ROOT, str(current_user.user_id))
    os.makedirs(user_dir, exist_ok=True)

    extension = os.path.splitext(file.filename or "")[1] or ".jpg"
    filename = f"{uuid.uuid4().hex}{extension}"
    file_path = os.path.join(user_dir, filename)

    with open(file_path, "wb") as f:
        f.write(contents)

    # Normalize to forward slashes for consistent URLs across OSes
    stored_path = file_path.replace(os.sep, "/")

    new_analysis = SkinAnalysis(
        user_id=current_user.user_id,
        image_path=stored_path,
        analysis_status="PENDING",
        image_quality_status="UNVERIFIED"
    )

    db.add(new_analysis)
    db.commit()
    db.refresh(new_analysis)

    return new_analysis


@router.get("/{analysis_id}", response_model=SkinAnalysisResponse)
def get_skin_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return _get_owned_analysis(analysis_id, current_user, db)


@router.put("/{analysis_id}", response_model=SkinAnalysisResponse)
def update_skin_analysis(
    analysis_id: int,
    data: SkinAnalysisUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = _get_owned_analysis(analysis_id, current_user, db)

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(analysis, field, value)

    db.commit()
    db.refresh(analysis)

    return analysis


@router.delete("/{analysis_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_skin_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = _get_owned_analysis(analysis_id, current_user, db)

    if os.path.exists(analysis.image_path):
        os.remove(analysis.image_path)

    db.delete(analysis)
    db.commit()

    return None