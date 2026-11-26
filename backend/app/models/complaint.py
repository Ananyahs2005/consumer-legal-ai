"""
Complaint ORM model.
"""

from __future__ import annotations

import enum
from datetime import datetime

from sqlalchemy import DateTime, Enum as SAEnum, ForeignKey, Index, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class ComplaintStatus(str, enum.Enum):
    """Lifecycle states a complaint can move through."""

    SUBMITTED = "submitted"
    UNDER_REVIEW = "under_review"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"
    REJECTED = "rejected"
    CLOSED = "closed"


class Complaint(Base):
    """Represents a consumer grievance submitted by a user."""

    __tablename__ = "complaints"
    __table_args__ = (
        Index("ix_complaints_user_id_status", "user_id", "status"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )

    complaint_text: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str | None] = mapped_column(String(150), nullable=True, index=True)
    company_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    product_or_service: Mapped[str | None] = mapped_column(String(255), nullable=True)

    status: Mapped[ComplaintStatus] = mapped_column(
        SAEnum(ComplaintStatus, name="complaint_status"),
        default=ComplaintStatus.SUBMITTED,
        nullable=False,
        index=True,
    )

    complaint_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    user: Mapped["User"] = relationship(back_populates="complaints")

    evidences: Mapped[list["ComplaintEvidence"]] = relationship(
        back_populates="complaint", cascade="all, delete-orphan"
    )
    retrieved_laws: Mapped[list["RetrievedLaw"]] = relationship(
        back_populates="complaint", cascade="all, delete-orphan"
    )
    generated_letters: Mapped[list["GeneratedLetter"]] = relationship(
        back_populates="complaint", cascade="all, delete-orphan"
    )
    prediction_results: Mapped[list["PredictionResult"]] = relationship(
        back_populates="complaint", cascade="all, delete-orphan"
    )
    authority_recommendations: Mapped[list["AuthorityRecommendation"]] = relationship(
        back_populates="complaint", cascade="all, delete-orphan"
    )
    history_entries: Mapped[list["ComplaintHistory"]] = relationship(
        back_populates="complaint", cascade="all, delete-orphan", order_by="ComplaintHistory.timestamp"
    )

    def __repr__(self) -> str:  # pragma: no cover - debugging helper only
        return f"<Complaint id={self.id} user_id={self.user_id} status={self.status.value}>"
