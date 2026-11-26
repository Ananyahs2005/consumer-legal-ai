"""
ComplaintEvidence-related Pydantic schemas.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ComplaintEvidenceCreate(BaseModel):
    """Metadata accompanying an evidence file upload."""

    file_name: str = Field(max_length=255)
    file_type: str = Field(max_length=50)


class ComplaintEvidenceResponse(BaseModel):
    """Public representation of an uploaded evidence file."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    complaint_id: int
    file_name: str
    file_type: str
    file_path: str
    ocr_extracted_text: str | None
    uploaded_at: datetime
