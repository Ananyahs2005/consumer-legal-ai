"""
AuthorityRecommendation repository.
"""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.authority_recommendation import AuthorityRecommendation


async def create(
    db: AsyncSession,
    *,
    complaint_id: int,
    authority_name: str,
    authority_type: str | None,
    reason: str | None,
) -> AuthorityRecommendation:
    """Persist a new authority recommendation and return it."""
    recommendation = AuthorityRecommendation(
        complaint_id=complaint_id,
        authority_name=authority_name,
        authority_type=authority_type,
        reason=reason,
    )
    db.add(recommendation)
    await db.commit()
    await db.refresh(recommendation)
    return recommendation


async def get_by_id(db: AsyncSession, recommendation_id: int) -> AuthorityRecommendation | None:
    """Fetch a single authority recommendation by its primary key, or None if not found."""
    result = await db.execute(
        select(AuthorityRecommendation).where(AuthorityRecommendation.id == recommendation_id)
    )
    return result.scalar_one_or_none()


async def list_by_complaint(db: AsyncSession, complaint_id: int) -> list[AuthorityRecommendation]:
    """List all authority recommendations for a given complaint, newest first."""
    result = await db.execute(
        select(AuthorityRecommendation)
        .where(AuthorityRecommendation.complaint_id == complaint_id)
        .order_by(AuthorityRecommendation.generated_at.desc())
    )
    return list(result.scalars().all())


async def delete_by_complaint(db: AsyncSession, complaint_id: int) -> None:
    """
    Deletes all authority recommendations for a complaint.

    Used before persisting a fresh agent-generated recommendation run so
    re-running it replaces stale results rather than accumulating
    duplicates, consistent with the pattern established for RetrievedLaw
    (Module 6) and PredictionResult (Module 9).
    """
    existing = await list_by_complaint(db, complaint_id)
    for record in existing:
        await db.delete(record)
    await db.commit()
