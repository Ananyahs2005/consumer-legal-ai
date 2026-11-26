"""
OCR service.

Orchestrates running text extraction against an evidence file: enforces
ownership (via the parent complaint), runs the (blocking, CPU-bound)
extraction off the event loop, and persists the result to
`ComplaintEvidence.ocr_extracted_text`.
"""

import asyncio

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.complaint_evidence import ComplaintEvidence
from app.models.user import User
from app.ocr.text_extractor import OCRProvider, get_ocr_provider
from app.repositories import complaint_evidence_repository
from app.services.complaint_evidence_service import get_owned_evidence


async def extract_evidence_text(
    db: AsyncSession,
    *,
    evidence_id: int,
    current_user: User,
    provider: OCRProvider | None = None,
) -> ComplaintEvidence:
    """
    Runs OCR/text extraction on an evidence file and persists the result.

    `provider` is optional and defaults to the shared `TesseractOCRProvider`
    — the parameter exists so tests can inject a fake provider.
    """
    evidence = await get_owned_evidence(db, evidence_id=evidence_id, current_user=current_user)
    provider = provider or get_ocr_provider()

    extracted_text = await asyncio.to_thread(provider.extract_text, evidence.file_path, evidence.file_type)

    return await complaint_evidence_repository.update(db, evidence, ocr_extracted_text=extracted_text)
