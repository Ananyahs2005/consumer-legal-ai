"""
Complaint history service.
"""

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.complaint_history import ComplaintHistory
from app.models.user import User
from app.repositories import complaint_history_repository
from app.schemas.complaint_history import ComplaintHistoryCreate
from app.services.complaint_service import get_owned_complaint


async def list_history(
    db: AsyncSession, *, complaint_id: int, current_user: User
) -> list[ComplaintHistory]:
    """Lists the status-transition history for a complaint, enforcing ownership."""
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    return await complaint_history_repository.list_by_complaint(db, complaint.id)


async def create_manual_entry(
    db: AsyncSession, *, complaint_id: int, current_user: User, payload: ComplaintHistoryCreate
) -> ComplaintHistory:
    """Appends a manual history entry (admin use only — enforced at the API layer)."""
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    return await complaint_history_repository.create(
        db,
        complaint_id=complaint.id,
        previous_status=complaint.status,
        current_status=payload.current_status,
        updated_by=current_user.id,
    )
