"""
Authority recommendation agent service.

Orchestrates running the Authority Recommendation Agent: enforces
ownership, requires the complaint to already have a category set (the
agent's deterministic authority lookup depends on it), runs the agent
off the event loop, and persists results — replacing any prior
agent-generated recommendations for that complaint, consistent with the
Module 6/9 pattern.

Kept separate from `authority_recommendation_service.py` (Module 3's
manual-CRUD service), mirroring how Module 6's `legal_retrieval_service.py`
was kept separate from Module 3's `retrieved_law_service.py`.
"""

import asyncio

from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.authority_recommendation_agent import AuthorityRecommendationAgent
from app.core.exceptions import BadRequestException
from app.models.authority_recommendation import AuthorityRecommendation
from app.models.complaint import Complaint
from app.models.user import User
from app.repositories import authority_recommendation_repository
from app.services.complaint_service import get_owned_complaint


async def recommend_authorities(
    db: AsyncSession,
    *,
    complaint_id: int,
    current_user: User,
    agent: AuthorityRecommendationAgent | None = None,
) -> tuple[Complaint, list[AuthorityRecommendation]]:
    """
    Runs the Authority Recommendation Agent against a complaint and
    persists the results, replacing any previous agent-generated
    recommendations for that complaint.

    Raises BadRequestException if the complaint has no category set yet
    (the agent's authority lookup is category-driven).
    """
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)

    if not complaint.category:
        raise BadRequestException(
            "Complaint has no category set yet. Run POST /complaints/{id}/analyze first."
        )

    agent = agent or AuthorityRecommendationAgent()
    drafts = await asyncio.to_thread(agent.recommend, complaint.complaint_text, complaint.category)

    await authority_recommendation_repository.delete_by_complaint(db, complaint.id)

    persisted: list[AuthorityRecommendation] = []
    for draft in drafts:
        record = await authority_recommendation_repository.create(
            db,
            complaint_id=complaint.id,
            authority_name=draft.authority_name,
            authority_type=draft.authority_type,
            reason=draft.reason,
        )
        persisted.append(record)

    return complaint, persisted
