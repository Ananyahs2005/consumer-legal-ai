"""
Complaint analysis API route.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.complaint import ComplaintResponse
from app.schemas.complaint_analysis import ComplaintAnalysisResponse
from app.services import complaint_analysis_service

router = APIRouter()


@router.post(
    "/{complaint_id}/analyze",
    response_model=ComplaintAnalysisResponse,
    summary="Run the Complaint Analysis Agent on a complaint",
)
async def analyze_complaint(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> ComplaintAnalysisResponse:
    """
    Extracts category, company name, product/service, key entities, a
    timeline description, and a confidence score from the complaint's
    text via the local LLM.
    """
    complaint, analysis = await complaint_analysis_service.analyze_complaint(
        db, complaint_id=complaint_id, current_user=current_user
    )
    return ComplaintAnalysisResponse(
        complaint=ComplaintResponse.model_validate(complaint), analysis=analysis
    )
