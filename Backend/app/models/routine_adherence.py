from sqlalchemy import Column, BigInteger, Date, Boolean, Numeric, ForeignKey

from app.database import Base


class RoutineAdherence(Base):
    __tablename__ = "routine_adherence"

    adherence_id = Column(BigInteger, primary_key=True, index=True)

    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    plan_id = Column(
        BigInteger,
        ForeignKey("wellness_plans.plan_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    record_date = Column(Date, nullable=False)

    skincare_completed = Column(Boolean, nullable=False, server_default="false")
    hydration_completed = Column(Boolean, nullable=False, server_default="false")
    sleep_target_met = Column(Boolean, nullable=False, server_default="false")
    activity_completed = Column(Boolean, nullable=False, server_default="false")

    overall_score = Column(Numeric(5, 2))