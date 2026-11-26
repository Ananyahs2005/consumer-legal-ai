"""
Complaint analysis schemas.
"""

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.complaint import ComplaintResponse


class ComplaintAnalysisResult(BaseModel):
    """Structured entities extracted from a complaint's free-text description."""

    category: str | None = Field(
        default=None, description="Best-matching complaint category, or null if unclear."
    )
    company_name: str | None = Field(
        default=None, description="Company/seller/service-provider named in the complaint, if any."
    )
    product_or_service: str | None = Field(
        default=None, description="The specific product or service involved, if identifiable."
    )
    issue_summary: str = Field(description="One or two sentence neutral summary of the core issue.")
    key_entities: list[str] = Field(
        default_factory=list,
        description="Notable entities mentioned: amounts, order/reference numbers, dates, locations, etc.",
    )
    timeline_description: str | None = Field(
        default=None, description="Any timeline of events mentioned (e.g. 'ordered 3 weeks ago, no response since')."
    )
    confidence_score: float = Field(
        ge=0.0, le=1.0, description="Agent's self-assessed confidence in this extraction."
    )


class ComplaintAnalysisResponse(BaseModel):
    """API response combining the (possibly auto-filled) complaint and the raw analysis."""

    model_config = ConfigDict(from_attributes=True)

    complaint: ComplaintResponse
    analysis: ComplaintAnalysisResult
