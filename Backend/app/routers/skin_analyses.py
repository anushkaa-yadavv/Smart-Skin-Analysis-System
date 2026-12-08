
import os
import uuid
from pathlib import Path
from typing import List

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    status
)
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.skin_analysis import SkinAnalysis
from app.schemas.skin_analysis import (
    SkinAnalysisResponse,
    SkinAnalysisUpdate
)
from app.services.auth import get_current_user
from app.services.skin_model import predict_skin_type


router = APIRouter(
    prefix="/api/users/me/skin-analyses",
    tags=["Skin Analyses"]
)

UPLOAD_ROOT = "uploads/skin_analyses"

ALLOWED_CONTENT_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp"
}

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024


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
    return (
        db.query(SkinAnalysis)
        .filter(SkinAnalysis.user_id == current_user.user_id)
        .order_by(SkinAnalysis.created_at.desc())
        .all()
    )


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

    extension = ALLOWED_CONTENT_TYPES.get(file.content_type)

    if not extension:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPEG, PNG, or WEBP images are allowed"
        )

    contents = await file.read()

    if not contents:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image is empty"
        )

    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image must be under 10 MB"
        )

    # Run the trained EfficientNet-B0 model.
    try:
        result = predict_skin_type(contents)

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc)
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Skin analysis service is temporarily unavailable"
        )

    user_dir = os.path.join(
        UPLOAD_ROOT,
        str(current_user.user_id)
    )

    os.makedirs(user_dir, exist_ok=True)

    filename = f"{uuid.uuid4().hex}{extension}"
    file_path = os.path.join(user_dir, filename)

    stored_path = file_path.replace(os.sep, "/")

    try:
        with open(file_path, "wb") as image_file:
            image_file.write(contents)

        new_analysis = SkinAnalysis(
            user_id=current_user.user_id,
            image_path=stored_path,
            prediction=result["predicted_skin_type"],
            confidence_score=round(
                result["model_score_percent"] / 100,
                5
            ),
            class_scores=result["class_scores"],
            analysis_status="COMPLETED",
            image_quality_status="UNVERIFIED"
        )

        db.add(new_analysis)
        db.commit()
        db.refresh(new_analysis)

        return new_analysis

    except Exception:
        db.rollback()

        if os.path.exists(file_path):
            os.remove(file_path)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to save skin analysis"
        )


@router.get(
    "/{analysis_id}",
    response_model=SkinAnalysisResponse
)
def get_skin_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return _get_owned_analysis(
        analysis_id,
        current_user,
        db
    )


@router.put(
    "/{analysis_id}",
    response_model=SkinAnalysisResponse
)
def update_skin_analysis(
    analysis_id: int,
    data: SkinAnalysisUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    analysis = _get_owned_analysis(
        analysis_id,
        current_user,
        db
    )

    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(analysis, field, value)

    db.commit()
    db.refresh(analysis)

    return analysis


@router.delete(
    "/{analysis_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_skin_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    analysis = _get_owned_analysis(
        analysis_id,
        current_user,
        db
    )

    image_path = analysis.image_path

    db.delete(analysis)
    db.commit()

    if os.path.exists(image_path):
        os.remove(image_path)

    return None
