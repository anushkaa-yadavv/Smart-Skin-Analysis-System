from sqlalchemy import Column, BigInteger, String, Date, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database import Base


class WellnessPlan(Base):
    __tablename__ = "wellness_plans"

    plan_id = Column(BigInteger, primary_key=True, index=True)

    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    title = Column(String(200), nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date)
    status = Column(String(50), nullable=False, server_default="ACTIVE")

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp()
    )