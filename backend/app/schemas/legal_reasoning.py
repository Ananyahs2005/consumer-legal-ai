"""
Legal reasoning schemas.
"""

from pydantic import BaseModel, ConfigDict, Field


class LawApplicability(BaseModel):
    """Explains whether and why a specific retrieved law applies to the complaint."""

    law_title: str
    law_section: str | None = None
    applies: bool
    explanation: str


class ConfidenceBreakdown(BaseModel):
    """
    Confidence score breakdown, per the project spec's "Law Match /
    Complaint Match / Prediction Confidence" requirement.

    `prediction_confidence` is intentionally left out here — it belongs
    to the Outcome Prediction Agent (a later module) and will be
    combined with this breakdown at the dashboard/API-aggregation layer,
    not computed by this agent.
    """

    law_match_confidence: float = Field(
        ge=0.0, le=1.0, description="Average semantic similarity score of the retrieved laws (deterministic, not LLM-generated)."
    )
    complaint_match_confidence: float = Field(
        ge=0.0, le=1.0, description="LLM's self-assessed confidence that the retrieved laws genuinely address this complaint."
    )
    overall_confidence: float = Field(
        ge=0.0, le=1.0, description="Blended confidence: average of law_match_confidence and complaint_match_confidence."
    )


class LegalReasoningResult(BaseModel):
    """Structured output of the Legal Reasoning Agent."""

    reasoning_summary: str = Field(description="Overall explanation of how the retrieved laws relate to the complaint.")
    law_applicability: list[LawApplicability] = Field(default_factory=list)
    rights_explanation: str | None = Field(
        default=None, description="Plain-language explanation of the consumer's rights, informed by graph context if available."
    )
    confidence: ConfidenceBreakdown


class LegalReasoningResponse(BaseModel):
    """API response wrapping the reasoning result with the complaint ID it was generated for."""

    model_config = ConfigDict(from_attributes=True)

    complaint_id: int
    reasoning: LegalReasoningResult
