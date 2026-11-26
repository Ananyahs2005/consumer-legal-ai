"""
Coordinator pipeline schemas.
"""

from typing import Literal

from pydantic import BaseModel, ConfigDict

from app.schemas.authority_recommendation import AuthorityRecommendationResponse
from app.schemas.complaint import ComplaintResponse
from app.schemas.complaint_analysis import ComplaintAnalysisResult
from app.schemas.generated_letter import GeneratedLetterResponse
from app.schemas.legal_reasoning import LegalReasoningResult
from app.schemas.prediction_result import PredictionResultResponse
from app.schemas.retrieved_law import RetrievedLawResponse


class StepStatus(BaseModel):
    """Outcome of a single pipeline step, so the caller can see exactly what succeeded/failed."""

    status: Literal["success", "failed"]
    error: str | None = None


class CoordinatorResult(BaseModel):
    """
    Aggregated result of running the full multi-agent pipeline on a
    complaint. Any individual step may have failed (e.g. Ollama/Neo4j/
    FAISS/the ML model not being available) without the whole pipeline
    failing — check `step_status` for exactly which steps succeeded.
    """

    model_config = ConfigDict(from_attributes=True)

    complaint: ComplaintResponse
    analysis: ComplaintAnalysisResult | None = None
    retrieved_laws: list[RetrievedLawResponse] = []
    reasoning: LegalReasoningResult | None = None
    prediction: PredictionResultResponse | None = None
    generated_letter: GeneratedLetterResponse | None = None
    authority_recommendations: list[AuthorityRecommendationResponse] = []
    step_status: dict[str, StepStatus]
