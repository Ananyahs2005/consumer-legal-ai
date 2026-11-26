"""
AuthorityRecommendation ORM model.
"""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class AuthorityRecommendation(Base):
    """Represents a recommended escalation authority for a complaint."""

    __tablename__ = "authority_recommendations"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    complaint_id: Mapped[int] = mapped_column(
        ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False, index=True
    )

    authority_name: Mapped[str] = mapped_column(String(255), nullable=False)
    authority_type: Mapped[str | None] = mapped_column(String(150), nullable=True)
    reason: Mapped[str | None] = mapped_column(Text, nullable=True)

    generated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    complaint: Mapped["Complaint"] = relationship(back_populates="authority_recommendations")

    def __repr__(self) -> str:  # pragma: no cover - debugging helper only
        return f"<AuthorityRecommendation id={self.id} complaint_id={self.complaint_id} authority={self.authority_name!r}>"
