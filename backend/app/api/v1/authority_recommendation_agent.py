"""
Authority recommendation agent API route.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.authority_recommendation import AuthorityRecommendation
from app.models.user import User
from app.schemas.authority_recommendation import AuthorityRecommendationResponse
from app.services import authority_agent_service

router = APIRouter()


@router.post(
    "/{complaint_id}/recommend-authorities",
    response_model=list[AuthorityRecommendationResponse],
    summary="Run the Authority Recommendation Agent on a complaint",
)
async def recommend_authorities(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> list[AuthorityRecommendation]:
    """
    Recommends the appropriate escalation authorities for a complaint
    based on its category (Module 7's taxonomy), with LLM-generated
    complaint-specific reasoning for each. Replaces any previous
    agent-generated recommendations for this complaint.

    Requires the complaint to already have a category set — run
    POST /complaints/{id}/analyze first if it doesn't.
    """
    _complaint, recommendations = await authority_agent_service.recommend_authorities(
        db, complaint_id=complaint_id, current_user=current_user
    )
    return recommendations
