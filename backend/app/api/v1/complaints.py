"""
Complaint API routes.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.complaint import Complaint
from app.models.user import User
from app.schemas.complaint import ComplaintCreate, ComplaintResponse, ComplaintUpdate
from app.services import complaint_service

router = APIRouter()


@router.post(
    "",
    response_model=ComplaintResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Submit a new complaint",
)
async def create_complaint(
    payload: ComplaintCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> Complaint:
    """Creates a new complaint owned by the authenticated user."""
    return await complaint_service.create_complaint(db, user=current_user, payload=payload)


@router.get(
    "",
    response_model=list[ComplaintResponse],
    summary="List complaints (own complaints for users, all complaints for admins)",
)
async def list_complaints(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> list[Complaint]:
    """Lists complaints visible to the authenticated user."""
    return await complaint_service.list_complaints(db, current_user=current_user)


@router.get(
    "/{complaint_id}",
    response_model=ComplaintResponse,
    summary="Get a single complaint by ID",
)
async def get_complaint(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> Complaint:
    """Fetches a single complaint, enforcing ownership (or admin access)."""
    return await complaint_service.get_owned_complaint(
        db, complaint_id=complaint_id, current_user=current_user
    )


@router.put(
    "/{complaint_id}",
    response_model=ComplaintResponse,
    summary="Update a complaint (partial update)",
)
async def update_complaint(
    complaint_id: int,
    payload: ComplaintUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> Complaint:
    """Updates a complaint. If `status` changes, a ComplaintHistory entry is recorded automatically."""
    complaint = await complaint_service.get_owned_complaint(
        db, complaint_id=complaint_id, current_user=current_user
    )
    return await complaint_service.update_complaint(
        db, complaint=complaint, payload=payload, current_user=current_user
    )


@router.delete(
    "/{complaint_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a complaint",
)
async def delete_complaint(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    """Deletes a complaint and all of its dependent records (cascade)."""
    complaint = await complaint_service.get_owned_complaint(
        db, complaint_id=complaint_id, current_user=current_user
    )
    await complaint_service.delete_complaint(db, complaint=complaint)
