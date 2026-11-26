"""
Legal reasoning API route.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.legal_reasoning import LegalReasoningResponse
from app.services import legal_reasoning_service

router = APIRouter()


@router.post(
    "/{complaint_id}/reasoning",
    response_model=LegalReasoningResponse,
    summary="Run the Legal Reasoning Agent on a complaint",
)
async def generate_reasoning(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> LegalReasoningResponse:
    """
    Explains why the complaint's retrieved laws apply, generates a
    rights explanation (using graph context if available), and returns
    a law-match / complaint-match confidence breakdown.

    Requires laws to have already been retrieved for this complaint via
    POST /complaints/{id}/retrieve-laws.
    """
    complaint, reasoning = await legal_reasoning_service.generate_reasoning(
        db, complaint_id=complaint_id, current_user=current_user
    )
    return LegalReasoningResponse(complaint_id=complaint.id, reasoning=reasoning)
