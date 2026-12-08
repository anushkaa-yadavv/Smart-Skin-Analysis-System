
from sqlalchemy import Column, BigInteger, String, Text, Numeric, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql import func

from app.database import Base


class SkinAnalysis(Base):
    __tablename__ = "skin_analyses"

    analysis_id = Column(BigInteger, primary_key=True, index=True)

    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    image_path = Column(Text, nullable=False)
    prediction = Column(String(100))
    confidence_score = Column(Numeric(6, 5))
    class_scores = Column(JSONB)
    gradcam_path = Column(Text)
    image_quality_status = Column(String(50))
    analysis_status = Column(String(50))

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp()
    )
