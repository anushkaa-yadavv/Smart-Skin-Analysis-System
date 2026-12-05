from sqlalchemy import Column, BigInteger, String, Text, DateTime
from sqlalchemy.sql import func

from app.database import Base


class HomeRemedy(Base):
    __tablename__ = "home_remedies"

    remedy_id = Column(BigInteger, primary_key=True, index=True)

    title = Column(String(200), nullable=False)
    image_filename = Column(String(255))
    skin_concern = Column(String(100), nullable=False, index=True)
    skin_type = Column(String(50))
    description = Column(Text, nullable=False)
    ingredients = Column(Text, nullable=False)
    steps = Column(Text, nullable=False)
    caution_note = Column(Text)

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp()
    )