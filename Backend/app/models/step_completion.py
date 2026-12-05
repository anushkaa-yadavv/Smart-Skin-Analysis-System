from sqlalchemy import Column, BigInteger, Date, Boolean, ForeignKey, UniqueConstraint

from app.database import Base


class StepCompletion(Base):
    __tablename__ = "step_completions"

    completion_id = Column(BigInteger, primary_key=True, index=True)
    step_id = Column(
        BigInteger,
        ForeignKey("plan_steps.step_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    record_date = Column(Date, nullable=False)
    completed = Column(Boolean, nullable=False, server_default="false")

    __table_args__ = (
        UniqueConstraint("step_id", "record_date", name="uq_step_date"),
    )