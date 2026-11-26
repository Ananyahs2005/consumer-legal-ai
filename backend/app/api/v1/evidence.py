"""
Complaint evidence API routes.
"""

from fastapi import APIRouter, Depends, File, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.complaint_evidence import ComplaintEvidence
from app.models.user import User
from app.schemas.complaint_evidence import ComplaintEvidenceResponse
from app.services import complaint_evidence_service

router = APIRouter()


@router.post(
    "/{complaint_id}/evidence",
    response_model=ComplaintEvidenceResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload an evidence file (invoice, bill, image, or PDF) for a complaint",
)
async def upload_evidence(
    complaint_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> ComplaintEvidence:
    return await complaint_evidence_service.upload_evidence(
        db, complaint_id=complaint_id, current_user=current_user, file=file
    )


@router.get(
    "/{complaint_id}/evidence",
    response_model=list[ComplaintEvidenceResponse],
    summary="List evidence files attached to a complaint",
)
async def list_evidence(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> list[ComplaintEvidence]:
    return await complaint_evidence_service.list_evidence(
        db, complaint_id=complaint_id, current_user=current_user
    )


@router.get(
    "/evidence/{evidence_id}",
    response_model=ComplaintEvidenceResponse,
    summary="Get metadata for a single evidence file",
)
async def get_evidence(
    evidence_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> ComplaintEvidence:
    return await complaint_evidence_service.get_owned_evidence(
        db, evidence_id=evidence_id, current_user=current_user
    )


@router.delete(
    "/evidence/{evidence_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete an evidence file",
)
async def delete_evidence(
    evidence_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    evidence = await complaint_evidence_service.get_owned_evidence(
        db, evidence_id=evidence_id, current_user=current_user
    )
    await complaint_evidence_service.delete_evidence(db, evidence=evidence)
