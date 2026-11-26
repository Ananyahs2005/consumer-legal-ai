"""
RetrievedLaw-related Pydantic schemas.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class RetrievedLawCreate(BaseModel):
    """Payload for recording a law retrieved by the RAG pipeline."""

    law_title: str = Field(max_length=500)
    law_section: str | None = Field(default=None, max_length=255)
    source: str | None = Field(default=None, max_length=255)
    similarity_score: float | None = Field(default=None, ge=0.0, le=1.0)
    retrieved_text: str | None = None


class RetrievedLawResponse(BaseModel):
    """Public representation of a retrieved law linked to a complaint."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    complaint_id: int
    law_title: str
    law_section: str | None
    source: str | None
    similarity_score: float | None
    retrieved_text: str | None
    retrieved_at: datetime
