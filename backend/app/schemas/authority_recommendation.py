"""
AuthorityRecommendation-related Pydantic schemas.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class AuthorityRecommendationCreate(BaseModel):
    """Payload for recording a recommended escalation authority."""

    authority_name: str = Field(max_length=255)
    authority_type: str | None = Field(default=None, max_length=150)
    reason: str | None = None


class AuthorityRecommendationResponse(BaseModel):
    """Public representation of an authority recommendation."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    complaint_id: int
    authority_name: str
    authority_type: str | None
    reason: str | None
    generated_at: datetime
