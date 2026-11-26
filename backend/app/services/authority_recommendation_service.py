"""
Authority recommendation service.
"""

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.authority_recommendation import AuthorityRecommendation
from app.models.user import User
from app.repositories import authority_recommendation_repository
from app.schemas.authority_recommendation import AuthorityRecommendationCreate
from app.services.complaint_service import get_owned_complaint


async def create_authority_recommendation(
    db: AsyncSession, *, complaint_id: int, current_user: User, payload: AuthorityRecommendationCreate
) -> AuthorityRecommendation:
    """Records an authority recommendation against a complaint, enforcing ownership."""
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    return await authority_recommendation_repository.create(
        db,
        complaint_id=complaint.id,
        authority_name=payload.authority_name,
        authority_type=payload.authority_type,
        reason=payload.reason,
    )


async def list_authority_recommendations(
    db: AsyncSession, *, complaint_id: int, current_user: User
) -> list[AuthorityRecommendation]:
    """Lists authority recommendations for a complaint, enforcing ownership."""
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    return await authority_recommendation_repository.list_by_complaint(db, complaint.id)


async def get_owned_authority_recommendation(
    db: AsyncSession, *, recommendation_id: int, current_user: User
) -> AuthorityRecommendation:
    """Fetches a single authority recommendation, enforcing ownership of its parent complaint."""
    recommendation = await authority_recommendation_repository.get_by_id(db, recommendation_id)
    if recommendation is None:
        raise NotFoundException(f"Authority recommendation with id {recommendation_id} not found")
    await get_owned_complaint(db, complaint_id=recommendation.complaint_id, current_user=current_user)
    return recommendation
