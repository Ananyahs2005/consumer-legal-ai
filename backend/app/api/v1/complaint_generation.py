"""
Complaint generation API route.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.generated_letter import GeneratedLetter
from app.models.user import User
from app.schemas.generated_letter import GeneratedLetterResponse
from app.services import complaint_generation_service

router = APIRouter()


@router.post(
    "/{complaint_id}/generate-letter",
    response_model=GeneratedLetterResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Run the Complaint Generation Agent to draft a formal complaint letter",
)
async def generate_letter(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> GeneratedLetter:
    """
    Drafts a new formal complaint letter using the complaint's details
    and any laws retrieved for it (Module 6), and persists it. Does not
    affect previously generated letters — use the Module 3
    `/complaints/letters/{id}` endpoints to edit or delete drafts.
    """
    _complaint, letter = await complaint_generation_service.generate_letter(
        db, complaint_id=complaint_id, current_user=current_user
    )
    return letter
