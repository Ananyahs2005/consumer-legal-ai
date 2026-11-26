"""
Complaint-related Pydantic schemas.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.complaint import ComplaintStatus


class ComplaintCreate(BaseModel):
    """Payload for POST /complaints — submitting a new grievance."""

    complaint_text: str = Field(min_length=10, description="Full natural-language complaint text.")
    category: str | None = Field(default=None, max_length=150)
    company_name: str | None = Field(default=None, max_length=255)
    product_or_service: str | None = Field(default=None, max_length=255)
    complaint_date: datetime | None = Field(
        default=None, description="Date the underlying incident occurred, if known."
    )


class ComplaintUpdate(BaseModel):
    """Payload for PUT /complaints/{id} — all fields optional (partial update)."""

    complaint_text: str | None = Field(default=None, min_length=10)
    category: str | None = Field(default=None, max_length=150)
    company_name: str | None = Field(default=None, max_length=255)
    product_or_service: str | None = Field(default=None, max_length=255)
    complaint_date: datetime | None = None
    status: ComplaintStatus | None = None


class ComplaintResponse(BaseModel):
    """Public representation of a Complaint returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    complaint_text: str
    category: str | None
    company_name: str | None
    product_or_service: str | None
    status: ComplaintStatus
    complaint_date: datetime | None
    created_at: datetime
    updated_at: datetime
