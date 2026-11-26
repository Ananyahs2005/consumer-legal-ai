"""
PredictionResult-related Pydantic schemas.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PredictionResultCreate(BaseModel):
    """Payload for recording an ML outcome prediction."""

    refund_probability: float | None = Field(default=None, ge=0.0, le=1.0)
    replacement_probability: float | None = Field(default=None, ge=0.0, le=1.0)
    compensation_probability: float | None = Field(default=None, ge=0.0, le=1.0)
    confidence_score: float | None = Field(default=None, ge=0.0, le=1.0)
    explanation: str | None = None


class PredictionResultResponse(BaseModel):
    """Public representation of a prediction result."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    complaint_id: int
    refund_probability: float | None
    replacement_probability: float | None
    compensation_probability: float | None
    confidence_score: float | None
    explanation: str | None
    predicted_at: datetime
