"""
ComplaintHistory repository.

This is an append-only audit trail: there is deliberately no `update` or
`delete` function here.
"""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.complaint import ComplaintStatus
from app.models.complaint_history import ComplaintHistory


async def create(
    db: AsyncSession,
    *,
    complaint_id: int,
    previous_status: ComplaintStatus | None,
    current_status: ComplaintStatus,
    updated_by: int | None,
) -> ComplaintHistory:
    """Append a new status-transition entry to a complaint's history."""
    entry = ComplaintHistory(
        complaint_id=complaint_id,
        previous_status=previous_status,
        current_status=current_status,
        updated_by=updated_by,
    )
    db.add(entry)
    await db.commit()
    await db.refresh(entry)
    return entry


async def list_by_complaint(db: AsyncSession, complaint_id: int) -> list[ComplaintHistory]:
    """List all history entries for a given complaint in chronological order."""
    result = await db.execute(
        select(ComplaintHistory)
        .where(ComplaintHistory.complaint_id == complaint_id)
        .order_by(ComplaintHistory.timestamp.asc())
    )
    return list(result.scalars().all())
