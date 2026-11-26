"""
OCR API route.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.complaint_evidence import ComplaintEvidence
from app.models.user import User
from app.schemas.complaint_evidence import ComplaintEvidenceResponse
from app.services import ocr_service

router = APIRouter()


@router.post(
    "/evidence/{evidence_id}/extract-text",
    response_model=ComplaintEvidenceResponse,
    summary="Run OCR/text extraction on an evidence file",
)
async def extract_evidence_text(
    evidence_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> ComplaintEvidence:
    """
    Extracts text from an evidence file (image via Tesseract OCR, PDF
    via direct text-layer extraction with OCR fallback for scanned
    pages) and persists it to `ocr_extracted_text`.
    """
    return await ocr_service.extract_evidence_text(db, evidence_id=evidence_id, current_user=current_user)
