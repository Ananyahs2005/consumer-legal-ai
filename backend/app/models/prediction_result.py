"""
PredictionResult ORM model.
"""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class PredictionResult(Base):
    """Represents an ML-generated outcome prediction for a complaint."""

    __tablename__ = "prediction_results"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    complaint_id: Mapped[int] = mapped_column(
        ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False, index=True
    )

    refund_probability: Mapped[float | None] = mapped_column(Float, nullable=True)
    replacement_probability: Mapped[float | None] = mapped_column(Float, nullable=True)
    compensation_probability: Mapped[float | None] = mapped_column(Float, nullable=True)
    confidence_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    explanation: Mapped[str | None] = mapped_column(Text, nullable=True)

    predicted_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    complaint: Mapped["Complaint"] = relationship(back_populates="prediction_results")

    def __repr__(self) -> str:  # pragma: no cover - debugging helper only
        return f"<PredictionResult id={self.id} complaint_id={self.complaint_id}>"
