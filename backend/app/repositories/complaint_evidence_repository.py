"""
ComplaintEvidence repository.
"""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.complaint_evidence import ComplaintEvidence


async def create(
    db: AsyncSession,
    *,
    complaint_id: int,
    file_name: str,
    file_type: str,
    file_path: str,
) -> ComplaintEvidence:
    """Persist a new evidence file record and return it."""
    evidence = ComplaintEvidence(
        complaint_id=complaint_id,
        file_name=file_name,
        file_type=file_type,
        file_path=file_path,
    )
    db.add(evidence)
    await db.commit()
    await db.refresh(evidence)
    return evidence


async def get_by_id(db: AsyncSession, evidence_id: int) -> ComplaintEvidence | None:
    """Fetch a single evidence record by its primary key, or None if not found."""
    result = await db.execute(select(ComplaintEvidence).where(ComplaintEvidence.id == evidence_id))
    return result.scalar_one_or_none()


async def list_by_complaint(db: AsyncSession, complaint_id: int) -> list[ComplaintEvidence]:
    """List all evidence files attached to a given complaint."""
    result = await db.execute(
        select(ComplaintEvidence)
        .where(ComplaintEvidence.complaint_id == complaint_id)
        .order_by(ComplaintEvidence.uploaded_at.desc())
    )
    return list(result.scalars().all())


async def update(db: AsyncSession, evidence: ComplaintEvidence, **fields) -> ComplaintEvidence:
    """Apply partial updates to an evidence record (e.g. OCR-extracted text) and persist them."""
    for field_name, value in fields.items():
        if value is not None:
            setattr(evidence, field_name, value)
    db.add(evidence)
    await db.commit()
    await db.refresh(evidence)
    return evidence


async def delete(db: AsyncSession, evidence: ComplaintEvidence) -> None:
    """Delete an evidence record."""
    await db.delete(evidence)
    await db.commit()
