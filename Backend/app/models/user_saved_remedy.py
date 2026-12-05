from sqlalchemy import Column, BigInteger, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.sql import func

from app.database import Base


class UserSavedRemedy(Base):
    __tablename__ = "user_saved_remedies"

    saved_id = Column(BigInteger, primary_key=True, index=True)

    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    remedy_id = Column(
        BigInteger,
        ForeignKey("home_remedies.remedy_id", ondelete="CASCADE"),
        nullable=False
    )

    saved_at = Column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp()
    )

    __table_args__ = (
        UniqueConstraint("user_id", "remedy_id", name="uq_user_remedy"),
    )