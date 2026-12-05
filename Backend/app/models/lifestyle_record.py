from sqlalchemy import Column, BigInteger, Date, Numeric, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database import Base


class LifestyleRecord(Base):
    __tablename__ = "lifestyle_records"

    lifestyle_id = Column(BigInteger, primary_key=True, index=True)

    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    record_date = Column(Date, nullable=False)

    sleep_hours = Column(Numeric(4, 2))
    water_intake_ml = Column(Integer)
    activity_type = Column(String(100))
    activity_duration_min = Column(Integer)
    skincare_adherence = Column(Numeric(5, 2))
    notes = Column(Text)

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp()
    )