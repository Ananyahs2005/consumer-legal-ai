"""
Retrieved law API routes.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.retrieved_law import RetrievedLaw
from app.models.user import User
from app.schemas.retrieved_law import RetrievedLawCreate, RetrievedLawResponse
from app.services import retrieved_law_service

router = APIRouter()


@router.post(
    "/{complaint_id}/retrieved-laws",
    response_model=RetrievedLawResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Record a law retrieved as relevant to a complaint",
)
async def create_retrieved_law(
    complaint_id: int,
    payload: RetrievedLawCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> RetrievedLaw:
    return await retrieved_law_service.create_retrieved_law(
        db, complaint_id=complaint_id, current_user=current_user, payload=payload
    )


@router.get(
    "/{complaint_id}/retrieved-laws",
    response_model=list[RetrievedLawResponse],
    summary="List laws retrieved for a complaint",
)
async def list_retrieved_laws(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> list[RetrievedLaw]:
    return await retrieved_law_service.list_retrieved_laws(
        db, complaint_id=complaint_id, current_user=current_user
    )
