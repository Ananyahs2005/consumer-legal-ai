"""
Authority recommendation API routes.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.authority_recommendation import AuthorityRecommendation
from app.models.user import User
from app.schemas.authority_recommendation import (
    AuthorityRecommendationCreate,
    AuthorityRecommendationResponse,
)
from app.services import authority_recommendation_service

router = APIRouter()


@router.post(
    "/{complaint_id}/authority-recommendations",
    response_model=AuthorityRecommendationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Record a recommended escalation authority for a complaint",
)
async def create_authority_recommendation(
    complaint_id: int,
    payload: AuthorityRecommendationCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> AuthorityRecommendation:
    return await authority_recommendation_service.create_authority_recommendation(
        db, complaint_id=complaint_id, current_user=current_user, payload=payload
    )


@router.get(
    "/{complaint_id}/authority-recommendations",
    response_model=list[AuthorityRecommendationResponse],
    summary="List authority recommendations for a complaint",
)
async def list_authority_recommendations(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> list[AuthorityRecommendation]:
    return await authority_recommendation_service.list_authority_recommendations(
        db, complaint_id=complaint_id, current_user=current_user
    )
