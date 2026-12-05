from sqlalchemy import Column, BigInteger, String, DateTime, Time, ForeignKey
from sqlalchemy.sql import func

from app.database import Base


class UserProfile(Base):
    __tablename__ = "user_profiles"

    profile_id = Column(BigInteger, primary_key=True, index=True)

    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
        unique=True
    )

    age_group = Column(String(50))
    skin_type = Column(String(50))
    primary_goal = Column(String(255))
    occupation_type = Column(String(100))

    work_start_time = Column(Time)
    work_end_time = Column(Time)

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp()
    )

    updated_at = Column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp(),
        onupdate=func.current_timestamp()
    )