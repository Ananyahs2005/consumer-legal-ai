"""
Complaint history API routes.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user, require_admin
from app.db.session import get_db
from app.models.complaint_history import ComplaintHistory
from app.models.user import User
from app.schemas.complaint_history import ComplaintHistoryCreate, ComplaintHistoryResponse
from app.services import complaint_history_service

router = APIRouter()


@router.get(
    "/{complaint_id}/history",
    response_model=list[ComplaintHistoryResponse],
    summary="List the status-transition history of a complaint",
)
async def list_complaint_history(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> list[ComplaintHistory]:
    """Lists all history entries for a complaint, oldest first."""
    return await complaint_history_service.list_history(
        db, complaint_id=complaint_id, current_user=current_user
    )


@router.post(
    "/{complaint_id}/history",
    response_model=ComplaintHistoryResponse,
    status_code=status.HTTP_201_CREATED,
    summary="[Admin only] Manually append a history entry",
)
async def create_history_entry(
    complaint_id: int,
    payload: ComplaintHistoryCreate,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> ComplaintHistory:
    """Appends a manual audit entry. Restricted to admins."""
    return await complaint_history_service.create_manual_entry(
        db, complaint_id=complaint_id, current_user=current_user, payload=payload
    )
