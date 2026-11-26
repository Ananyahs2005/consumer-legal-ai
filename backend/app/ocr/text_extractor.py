"""
OCR text extraction.

`OCRProvider` is an injectable interface (matching the `LLMProvider` /
`Neo4jClient` pattern from earlier modules), so the extraction logic can
be tested with a fake provider. `TesseractOCRProvider` is the real
implementation:

- **Images** (png/jpg/jpeg/webp): OCR'd directly via Tesseract.
- **PDFs**: text-layer extracted directly per page (fast, exact, no OCR
  needed) via PyMuPDF; any page whose extracted text is suspiciously
  short (below `MIN_TEXT_LENGTH_THRESHOLD`, suggesting a scanned image
  with no real text layer) is rasterized and OCR'd instead.
"""

import io
from abc import ABC, abstractmethod

from app.core.exceptions import BadRequestException, ExternalServiceException

MIN_TEXT_LENGTH_THRESHOLD = 20  # chars; below this, a PDF page is treated as scanned/image-only
PDF_RASTER_DPI = 200

SUPPORTED_IMAGE_TYPES = {"png", "jpg", "jpeg", "webp"}
SUPPORTED_FILE_TYPES = SUPPORTED_IMAGE_TYPES | {"pdf"}


class OCRProvider(ABC):
    """Abstract interface every concrete OCR backend must implement."""

    @abstractmethod
    def extract_text(self, file_path: str, file_type: str) -> str:
        """Extracts and returns all text found in the file at `file_path`."""
        raise NotImplementedError


class TesseractOCRProvider(OCRProvider):
    """Default production provider: Tesseract (via pytesseract) + PyMuPDF."""

    def extract_text(self, file_path: str, file_type: str) -> str:
        normalized_type = file_type.lower().lstrip(".")

        if normalized_type not in SUPPORTED_FILE_TYPES:
            raise BadRequestException(
                f"OCR does not support file type '{file_type}'. Supported types: "
                f"{sorted(SUPPORTED_FILE_TYPES)}"
            )

        if normalized_type == "pdf":
            return self._extract_from_pdf(file_path)
        return self._extract_from_image(file_path)

    def _extract_from_image(self, file_path: str) -> str:
        """OCRs a single image file directly."""
        from PIL import Image
        import pytesseract

        try:
            with Image.open(file_path) as image:
                text = pytesseract.image_to_string(image)
        except pytesseract.TesseractNotFoundError as exc:
            raise ExternalServiceException(
                "Tesseract OCR engine is not installed or not on PATH. Install it with "
                "`apt-get install tesseract-ocr` (Linux/Debian) or `brew install tesseract` (Mac)."
            ) from exc
        except Exception as exc:
            raise ExternalServiceException(f"OCR extraction failed on this image: {exc}") from exc

        return text.strip()

    def _extract_from_pdf(self, file_path: str) -> str:
        """
        Extracts text from a PDF, page by page: uses the PDF's real text
        layer where present, and falls back to rasterize-and-OCR for any
        page that appears to be a scanned image with no usable text layer.
        """
        import fitz

        try:
            document = fitz.open(file_path)
        except Exception as exc:
            raise ExternalServiceException(f"Could not open PDF for text extraction: {exc}") from exc

        try:
            page_texts = []
            for page in document:
                page_text = page.get_text().strip()
                if len(page_text) < MIN_TEXT_LENGTH_THRESHOLD:
                    page_text = self._ocr_pdf_page(page)
                if page_text:
                    page_texts.append(page_text)
            return "\n\n".join(page_texts).strip()
        finally:
            document.close()

    def _ocr_pdf_page(self, page) -> str:
        """Rasterizes a single PDF page to an image and OCRs it."""
        from PIL import Image
        import pytesseract

        pixmap = page.get_pixmap(dpi=PDF_RASTER_DPI)
        image_bytes = pixmap.tobytes("png")

        try:
            with Image.open(io.BytesIO(image_bytes)) as image:
                text = pytesseract.image_to_string(image)
        except pytesseract.TesseractNotFoundError as exc:
            raise ExternalServiceException(
                "Tesseract OCR engine is not installed or not on PATH. Install it with "
                "`apt-get install tesseract-ocr` (Linux/Debian) or `brew install tesseract` (Mac)."
            ) from exc
        except Exception as exc:
            raise ExternalServiceException(f"OCR extraction failed on a scanned PDF page: {exc}") from exc

        return text.strip()


_default_provider: OCRProvider | None = None


def get_ocr_provider() -> OCRProvider:
    """Returns the shared default OCR provider instance, creating it on first use."""
    global _default_provider
    if _default_provider is None:
        _default_provider = TesseractOCRProvider()
    return _default_provider
