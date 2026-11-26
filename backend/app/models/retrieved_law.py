"""
RetrievedLaw ORM model.
"""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class RetrievedLaw(Base):
    """Represents a legal provision retrieved as relevant to a complaint."""

    __tablename__ = "retrieved_laws"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    complaint_id: Mapped[int] = mapped_column(
        ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False, index=True
    )

    law_title: Mapped[str] = mapped_column(String(500), nullable=False)
    law_section: Mapped[str | None] = mapped_column(String(255), nullable=True)
    source: Mapped[str | None] = mapped_column(String(255), nullable=True)
    similarity_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    retrieved_text: Mapped[str | None] = mapped_column(Text, nullable=True)

    retrieved_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    complaint: Mapped["Complaint"] = relationship(back_populates="retrieved_laws")

    def __repr__(self) -> str:  # pragma: no cover - debugging helper only
        return f"<RetrievedLaw id={self.id} complaint_id={self.complaint_id} title={self.law_title!r}>"
