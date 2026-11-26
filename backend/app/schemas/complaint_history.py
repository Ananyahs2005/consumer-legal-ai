"""
ComplaintHistory-related Pydantic schemas.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models.complaint import ComplaintStatus


class ComplaintHistoryCreate(BaseModel):
    """Payload for manually recording a status transition."""

    current_status: ComplaintStatus


class ComplaintHistoryResponse(BaseModel):
    """Public representation of a single complaint status-transition event."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    complaint_id: int
    previous_status: ComplaintStatus | None
    current_status: ComplaintStatus
    updated_by: int | None
    timestamp: datetime
