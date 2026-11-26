"""
Complaint service.

`get_owned_complaint` is the shared ownership-check helper reused by
every other service in this module (evidence, retrieved laws, letters,
predictions, authority recommendations, history) since they all hang off
a Complaint and must enforce the same access rule.
"""

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ForbiddenException, NotFoundException
from app.models.complaint import Complaint
from app.models.user import User, UserRole
from app.repositories import complaint_history_repository, complaint_repository
from app.schemas.complaint import ComplaintCreate, ComplaintUpdate


async def create_complaint(db: AsyncSession, *, user: User, payload: ComplaintCreate) -> Complaint:
    """Creates a new complaint owned by the given user."""
    complaint = await complaint_repository.create(
        db,
        user_id=user.id,
        complaint_text=payload.complaint_text,
        category=payload.category,
        company_name=payload.company_name,
        product_or_service=payload.product_or_service,
        complaint_date=payload.complaint_date,
    )

    await complaint_history_repository.create(
        db,
        complaint_id=complaint.id,
        previous_status=None,
        current_status=complaint.status,
        updated_by=user.id,
    )
    return complaint


async def get_owned_complaint(db: AsyncSession, *, complaint_id: int, current_user: User) -> Complaint:
    """
    Fetches a complaint by ID, enforcing that the caller either owns it
    or is an admin.
    """
    complaint = await complaint_repository.get_by_id(db, complaint_id)
    if complaint is None:
        raise NotFoundException(f"Complaint with id {complaint_id} not found")

    if complaint.user_id != current_user.id and current_user.role != UserRole.ADMIN:
        raise ForbiddenException("You do not have access to this complaint")

    return complaint


async def list_complaints(db: AsyncSession, *, current_user: User) -> list[Complaint]:
    """Lists complaints visible to the caller: all of them for admins, own-only for regular users."""
    if current_user.role == UserRole.ADMIN:
        return await complaint_repository.list_all(db)
    return await complaint_repository.list_by_user(db, current_user.id)


async def update_complaint(
    db: AsyncSession, *, complaint: Complaint, payload: ComplaintUpdate, current_user: User
) -> Complaint:
    """
    Applies a partial update to a complaint. If the status field
    changes, a ComplaintHistory entry is recorded automatically.
    """
    previous_status = complaint.status

    updated_complaint = await complaint_repository.update(
        db,
        complaint,
        complaint_text=payload.complaint_text,
        category=payload.category,
        company_name=payload.company_name,
        product_or_service=payload.product_or_service,
        complaint_date=payload.complaint_date,
        status=payload.status,
    )

    if payload.status is not None and payload.status != previous_status:
        await complaint_history_repository.create(
            db,
            complaint_id=updated_complaint.id,
            previous_status=previous_status,
            current_status=updated_complaint.status,
            updated_by=current_user.id,
        )

    return updated_complaint


async def delete_complaint(db: AsyncSession, *, complaint: Complaint) -> None:
    """Deletes a complaint and all of its dependent records (cascade)."""
    await complaint_repository.delete(db, complaint)
