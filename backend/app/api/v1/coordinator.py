"""
Coordinator API route.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.coordinator import CoordinatorResult
from app.services import coordinator_service

router = APIRouter()


@router.post(
    "/{complaint_id}/process",
    response_model=CoordinatorResult,
    summary="Run the full multi-agent pipeline on a complaint (Coordinator Agent)",
)
async def process_complaint(
    complaint_id: int,
    top_k_laws: int = Query(default=5, ge=1, le=20, description="Number of laws to retrieve"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> CoordinatorResult:
    """
    Runs the complete pipeline in dependency order: Complaint Analysis,
    then (in parallel) Legal Retrieval / Outcome Prediction / Authority
    Recommendation, then (in parallel) Legal Reasoning / Complaint
    Generation.

    Every step is independently fault-tolerant — if a step's external
    dependency (Ollama, Neo4j, the FAISS index, the trained ML model)
    isn't available, that step is marked failed in the response's
    `step_status` and every other step still runs. This endpoint itself
    never returns an error status for a partial failure; check
    `step_status` to see what actually succeeded.
    """
    return await coordinator_service.run_full_pipeline(
        db, complaint_id=complaint_id, current_user=current_user, top_k_laws=top_k_laws
    )
