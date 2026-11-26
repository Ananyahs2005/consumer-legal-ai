"""
OCR package.

Extracts text from uploaded complaint evidence (invoices, bills,
screenshots, PDFs) — populating `ComplaintEvidence.ocr_extracted_text`,
left NULL since Module 3 pending this module.

Uses Tesseract (via `pytesseract`) for image OCR, and PyMuPDF for PDFs:
direct text-layer extraction where available (fast, exact), falling
back to per-page rasterization + OCR for scanned/image-only PDFs.
"""
