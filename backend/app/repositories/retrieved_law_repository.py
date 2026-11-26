"""
RetrievedLaw repository.
"""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.retrieved_law import RetrievedLaw


async def create(
    db: AsyncSession,
    *,
    complaint_id: int,
    law_title: str,
    law_section: str | None,
    source: str | None,
    similarity_score: float | None,
    retrieved_text: str | None,
) -> RetrievedLaw:
    """Persist a new retrieved-law record and return it."""
    retrieved_law = RetrievedLaw(
        complaint_id=complaint_id,
        law_title=law_title,
        law_section=law_section,
        source=source,
        similarity_score=similarity_score,
        retrieved_text=retrieved_text,
    )
    db.add(retrieved_law)
    await db.commit()
    await db.refresh(retrieved_law)
    return retrieved_law


async def get_by_id(db: AsyncSession, retrieved_law_id: int) -> RetrievedLaw | None:
    """Fetch a single retrieved-law record by its primary key, or None if not found."""
    result = await db.execute(select(RetrievedLaw).where(RetrievedLaw.id == retrieved_law_id))
    return result.scalar_one_or_none()


async def list_by_complaint(db: AsyncSession, complaint_id: int) -> list[RetrievedLaw]:
    """List all retrieved laws for a given complaint, highest similarity first."""
    result = await db.execute(
        select(RetrievedLaw)
        .where(RetrievedLaw.complaint_id == complaint_id)
        .order_by(RetrievedLaw.similarity_score.desc().nullslast())
    )
    return list(result.scalars().all())


async def delete_by_complaint(db: AsyncSession, complaint_id: int) -> None:
    """
    Deletes all retrieved-law records for a complaint.

    Used before persisting a fresh retrieval run so re-running the Legal
    Retrieval Agent replaces stale results rather than accumulating
    duplicates.
    """
    existing = await list_by_complaint(db, complaint_id)
    for record in existing:
        await db.delete(record)
    await db.commit()
