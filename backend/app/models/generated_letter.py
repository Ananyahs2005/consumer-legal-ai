"""
GeneratedLetter ORM model.
"""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class GeneratedLetter(Base):
    """Represents a formal complaint letter generated for a complaint."""

    __tablename__ = "generated_letters"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    complaint_id: Mapped[int] = mapped_column(
        ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False, index=True
    )

    subject: Mapped[str] = mapped_column(String(500), nullable=False)
    letter_content: Mapped[str] = mapped_column(Text, nullable=False)

    generated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    complaint: Mapped["Complaint"] = relationship(back_populates="generated_letters")

    def __repr__(self) -> str:  # pragma: no cover - debugging helper only
        return f"<GeneratedLetter id={self.id} complaint_id={self.complaint_id} subject={self.subject!r}>"
