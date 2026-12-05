from sqlalchemy import Column, BigInteger, Date, Numeric, Text, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB

from app.database import Base


class ProgressRecord(Base):
    __tablename__ = "progress_records"

    progress_id = Column(BigInteger, primary_key=True, index=True)

    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    analysis_id = Column(
        BigInteger,
        ForeignKey("skin_analyses.analysis_id", ondelete="SET NULL"),
        nullable=True
    )

    record_date = Column(Date, nullable=False)

    skin_indicators = Column(JSONB)
    routine_adherence = Column(Numeric(5, 2))
    sleep_average = Column(Numeric(4, 2))
    water_average = Column(Numeric(8, 2))
    activity_summary = Column(Text)
    comparison_notes = Column(Text)