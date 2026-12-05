from sqlalchemy import Column, BigInteger, String, Integer, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database import Base


class PlanStep(Base):
    __tablename__ = "plan_steps"

    step_id = Column(BigInteger, primary_key=True, index=True)
    plan_id = Column(
        BigInteger,
        ForeignKey("wellness_plans.plan_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    label = Column(String(200), nullable=False)
    sort_order = Column(Integer, nullable=False, server_default="0")
    created_at = Column(DateTime, nullable=False, server_default=func.current_timestamp())