"""
Coordinator service.

Orchestrates the full multi-agent pipeline for a complaint in the
correct dependency order:

    1. Complaint Analysis        (sequential - determines category, which
                                   everything else keys off of)
    2. Legal Retrieval           ┐
       Outcome Prediction        ├─ parallel (each only needs category)
       Authority Recommendation  ┘
    3. Legal Reasoning           ┐
       Complaint Generation      ┴─ parallel (both use the laws Step 2's
                                   retrieval persisted)

IMPORTANT: a single SQLAlchemy AsyncSession must not be used from
concurrent tasks — doing so corrupts connection state. Each parallel
branch below opens its own session via `AsyncSessionLocal()` rather
than reusing the request's session, so the concurrency here is genuine,
not simulated.

Every step is independently fault-tolerant: if one step fails (e.g.
Ollama/Neo4j/FAISS/the trained ML model isn't available), that failure
is captured in `step_status` and every other step still runs — a
temporarily-unavailable dependency for one agent shouldn't block the
others. This includes Step 1 itself: if analysis fails, the pipeline
continues using whatever category the complaint already has (from a
previous analysis run, or from seed data), rather than aborting outright.
"""

import asyncio
from typing import Any, Awaitable, Callable

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.db.session import AsyncSessionLocal
from app.models.user import User
from app.repositories import complaint_repository
from app.schemas.authority_recommendation import AuthorityRecommendationResponse
from app.schemas.complaint import ComplaintResponse
from app.schemas.coordinator import CoordinatorResult, StepStatus
from app.schemas.generated_letter import GeneratedLetterResponse
from app.schemas.prediction_result import PredictionResultResponse
from app.schemas.retrieved_law import RetrievedLawResponse
from app.services import (
    authority_agent_service,
    complaint_analysis_service,
    complaint_generation_service,
    legal_reasoning_service,
    legal_retrieval_service,
    outcome_prediction_service,
)
from app.services.complaint_service import get_owned_complaint

DEFAULT_TOP_K_LAWS = 5


async def _run_step(
    service_fn: Callable[..., Awaitable[tuple[Any, Any]]], **kwargs
) -> tuple[Any, AppException | None]:
    """
    Runs a single service function in its own database session, so it
    can safely execute concurrently with other steps sharing this
    helper. Returns (result, None) on success or (None, exception) on
    any AppException — never raises, so `asyncio.gather` callers don't
    need try/except around each task.
    """
    async with AsyncSessionLocal() as session:
        try:
            result = await service_fn(session, **kwargs)
            return result, None
        except AppException as exc:
            return None, exc


async def run_full_pipeline(
    db: AsyncSession,
    *,
    complaint_id: int,
    current_user: User,
    top_k_laws: int = DEFAULT_TOP_K_LAWS,
) -> CoordinatorResult:
    """Runs the full 6-agent pipeline on a complaint and returns the aggregated result."""
    # Ownership check up front, using the request's own session - fails
    # fast with 403/404 before any per-step sessions are opened.
    await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)

    step_status: dict[str, StepStatus] = {}

    # ---------------- Step 1: Complaint Analysis (sequential) ----------------
    analysis_pair, analysis_err = await _run_step(
        complaint_analysis_service.analyze_complaint, complaint_id=complaint_id, current_user=current_user
    )
    step_status["analysis"] = (
        StepStatus(status="success")
        if analysis_err is None
        else StepStatus(status="failed", error=analysis_err.message)
    )
    analysis_result = analysis_pair[1] if analysis_pair else None

    # ---------------- Step 2: parallel batch (retrieval, prediction, authority) ----------------
    (retrieval_pair, retrieval_err), (prediction_pair, prediction_err), (authority_pair, authority_err) = (
        await asyncio.gather(
            _run_step(
                legal_retrieval_service.retrieve_laws_for_complaint,
                complaint_id=complaint_id,
                current_user=current_user,
                top_k=top_k_laws,
            ),
            _run_step(
                outcome_prediction_service.predict_outcome, complaint_id=complaint_id, current_user=current_user
            ),
            _run_step(
                authority_agent_service.recommend_authorities, complaint_id=complaint_id, current_user=current_user
            ),
        )
    )

    step_status["retrieval"] = (
        StepStatus(status="success")
        if retrieval_err is None
        else StepStatus(status="failed", error=retrieval_err.message)
    )
    step_status["prediction"] = (
        StepStatus(status="success")
        if prediction_err is None
        else StepStatus(status="failed", error=prediction_err.message)
    )
    step_status["authority"] = (
        StepStatus(status="success")
        if authority_err is None
        else StepStatus(status="failed", error=authority_err.message)
    )

    retrieved_laws = retrieval_pair[1] if retrieval_pair else []
    prediction = prediction_pair[1] if prediction_pair else None
    authority_recommendations = authority_pair[1] if authority_pair else []

    # ---------------- Step 3: parallel batch (reasoning, generation) ----------------
    # Both re-query retrieved laws fresh from the database (persisted by
    # Step 2's retrieval, now committed and visible to new sessions) -
    # no need to pass Step 2's in-memory result between them.
    (reasoning_pair, reasoning_err), (generation_pair, generation_err) = await asyncio.gather(
        _run_step(legal_reasoning_service.generate_reasoning, complaint_id=complaint_id, current_user=current_user),
        _run_step(complaint_generation_service.generate_letter, complaint_id=complaint_id, current_user=current_user),
    )

    step_status["reasoning"] = (
        StepStatus(status="success")
        if reasoning_err is None
        else StepStatus(status="failed", error=reasoning_err.message)
    )
    step_status["generation"] = (
        StepStatus(status="success")
        if generation_err is None
        else StepStatus(status="failed", error=generation_err.message)
    )

    reasoning = reasoning_pair[1] if reasoning_pair else None
    generated_letter = generation_pair[1] if generation_pair else None

    # ---------------- Assemble final result ----------------
    final_complaint = await complaint_repository.get_by_id(db, complaint_id)

    return CoordinatorResult(
        complaint=ComplaintResponse.model_validate(final_complaint),
        analysis=analysis_result,
        retrieved_laws=[RetrievedLawResponse.model_validate(law) for law in retrieved_laws],
        reasoning=reasoning,
        prediction=PredictionResultResponse.model_validate(prediction) if prediction else None,
        generated_letter=GeneratedLetterResponse.model_validate(generated_letter) if generated_letter else None,
        authority_recommendations=[
            AuthorityRecommendationResponse.model_validate(rec) for rec in authority_recommendations
        ],
        step_status=step_status,
    )
