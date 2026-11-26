"""
Legal retrieval API route.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.retrieved_law import RetrievedLaw
from app.models.user import User
from app.schemas.retrieved_law import RetrievedLawResponse
from app.services import legal_retrieval_service

router = APIRouter()


@router.post(
    "/{complaint_id}/retrieve-laws",
    response_model=list[RetrievedLawResponse],
    summary="Run the Legal Retrieval Agent against a complaint",
)
async def retrieve_laws(
    complaint_id: int,
    top_k: int = Query(default=5, ge=1, le=20, description="Number of results to retrieve"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> list[RetrievedLaw]:
    """
    Runs semantic search over the legal knowledge base using the
    complaint's category and text as the query, and persists the top
    matches — replacing any results from a previous run on this complaint.
    """
    _complaint, retrieved_laws = await legal_retrieval_service.retrieve_laws_for_complaint(
        db, complaint_id=complaint_id, current_user=current_user, top_k=top_k
    )
    return retrieved_laws
