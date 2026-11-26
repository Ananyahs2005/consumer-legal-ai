"""
ComplaintHistory ORM model.
"""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, Enum as SAEnum, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.complaint import ComplaintStatus


class ComplaintHistory(Base):
    """Represents a single status-transition event for a complaint."""

    __tablename__ = "complaint_history"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    complaint_id: Mapped[int] = mapped_column(
        ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False, index=True
    )

    previous_status: Mapped[ComplaintStatus | None] = mapped_column(
        SAEnum(ComplaintStatus, name="complaint_status"), nullable=True
    )
    current_status: Mapped[ComplaintStatus] = mapped_column(
        SAEnum(ComplaintStatus, name="complaint_status"), nullable=False
    )

    updated_by: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    complaint: Mapped["Complaint"] = relationship(back_populates="history_entries")
    updated_by_user: Mapped["User | None"] = relationship(foreign_keys=[updated_by])

    def __repr__(self) -> str:  # pragma: no cover - debugging helper only
        return (
            f"<ComplaintHistory id={self.id} complaint_id={self.complaint_id} "
            f"{self.previous_status}->{self.current_status}>"
        )
