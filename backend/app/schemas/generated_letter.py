"""
GeneratedLetter-related Pydantic schemas.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class GeneratedLetterCreate(BaseModel):
    """Payload for creating a generated complaint letter."""

    subject: str = Field(max_length=500)
    letter_content: str = Field(min_length=1)


class GeneratedLetterUpdate(BaseModel):
    """Payload for editing a previously generated letter."""

    subject: str | None = Field(default=None, max_length=500)
    letter_content: str | None = Field(default=None, min_length=1)


class GeneratedLetterResponse(BaseModel):
    """Public representation of a generated letter."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    complaint_id: int
    subject: str
    letter_content: str
    generated_at: datetime
    updated_at: datetime
