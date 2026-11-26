"""
Legal retriever.
"""

from dataclasses import dataclass

from app.core.config import settings
from app.core.exceptions import ExternalServiceException
from app.rag.embeddings import embed_query
from app.rag.faiss_store import FaissVectorStore


@dataclass
class RetrievedChunk:
    """A single semantic search result, shaped to map directly onto the RetrievedLaw schema."""

    law_title: str
    law_section: str
    source: str
    similarity_score: float
    retrieved_text: str


class LegalRetriever:
    """Semantic search over the ingested legal knowledge base."""

    def __init__(self) -> None:
        self._store: FaissVectorStore | None = None

    def _get_store(self) -> FaissVectorStore:
        """Lazily loads the FAISS index from disk on first use."""
        if self._store is None:
            store = FaissVectorStore()
            try:
                store.load(settings.FAISS_INDEX_DIR)
            except FileNotFoundError as exc:
                raise ExternalServiceException(
                    "The legal knowledge base index has not been built yet. "
                    "Run `python -m app.rag.ingest` first."
                ) from exc
            self._store = store
        return self._store

    def warm_up(self) -> None:
        """Eagerly loads the FAISS index into memory (normally loaded lazily on first use).

        Called once during FastAPI startup so the first real retrieval
        request doesn't pay the disk-load cost. Safe to call more than
        once — `_get_store()` is already a cached singleton once loaded,
        so this is a no-op on any call after the first.
        """
        self._get_store()

    def retrieve(self, query: str, top_k: int = 5) -> list[RetrievedChunk]:
        """Returns the `top_k` legal knowledge chunks most semantically similar to `query`."""
        store = self._get_store()
        query_embedding = embed_query(query)
        results = store.search(query_embedding, top_k=top_k)

        return [
            RetrievedChunk(
                law_title=metadata.get("title", ""),
                law_section=metadata.get("section", ""),
                source=metadata.get("source_name", ""),
                similarity_score=round(score, 4),
                retrieved_text=metadata.get("text", ""),
            )
            for metadata, score in results
        ]


legal_retriever = LegalRetriever()
