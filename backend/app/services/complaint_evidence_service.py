"""
Complaint evidence service.
"""

import os
import uuid

from fastapi import UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.exceptions import BadRequestException, NotFoundException
from app.models.complaint_evidence import ComplaintEvidence
from app.models.user import User
from app.repositories import complaint_evidence_repository
from app.services.complaint_service import get_owned_complaint

_ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".webp"}


async def upload_evidence(
    db: AsyncSession, *, complaint_id: int, current_user: User, file: UploadFile
) -> ComplaintEvidence:
    """Validates and saves an uploaded evidence file, then records its metadata."""
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)

    original_name = file.filename or "upload"
    extension = os.path.splitext(original_name)[1].lower()
    if extension not in _ALLOWED_EXTENSIONS:
        raise BadRequestException(
            f"Unsupported file type '{extension}'. Allowed types: {sorted(_ALLOWED_EXTENSIONS)}"
        )

    contents = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(contents) > max_bytes:
        raise BadRequestException(f"File exceeds the maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB}MB")

    upload_dir = os.path.join(settings.UPLOAD_DIR, str(complaint.id))
    os.makedirs(upload_dir, exist_ok=True)

    stored_filename = f"{uuid.uuid4().hex}{extension}"
    stored_path = os.path.join(upload_dir, stored_filename)
    with open(stored_path, "wb") as f:
        f.write(contents)

    return await complaint_evidence_repository.create(
        db,
        complaint_id=complaint.id,
        file_name=original_name,
        file_type=extension.lstrip("."),
        file_path=stored_path,
    )


async def list_evidence(
    db: AsyncSession, *, complaint_id: int, current_user: User
) -> list[ComplaintEvidence]:
    """Lists evidence files attached to a complaint, enforcing ownership."""
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    return await complaint_evidence_repository.list_by_complaint(db, complaint.id)


async def get_owned_evidence(
    db: AsyncSession, *, evidence_id: int, current_user: User
) -> ComplaintEvidence:
    """Fetches a single evidence record, enforcing ownership of its parent complaint."""
    evidence = await complaint_evidence_repository.get_by_id(db, evidence_id)
    if evidence is None:
        raise NotFoundException(f"Evidence with id {evidence_id} not found")

    await get_owned_complaint(db, complaint_id=evidence.complaint_id, current_user=current_user)
    return evidence


async def delete_evidence(db: AsyncSession, *, evidence: ComplaintEvidence) -> None:
    """Deletes an evidence record and its underlying file on disk."""
    if os.path.exists(evidence.file_path):
        os.remove(evidence.file_path)
    await complaint_evidence_repository.delete(db, evidence)
