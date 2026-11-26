"""
FAISS vector store.
"""

import json
from pathlib import Path

import numpy as np


class FaissVectorStore:
    """A FAISS-backed semantic vector store with on-disk persistence."""

    INDEX_FILENAME = "index.faiss"
    METADATA_FILENAME = "metadata.json"

    def __init__(self) -> None:
        self._index = None
        self._metadata: list[dict] = []

    @property
    def size(self) -> int:
        """Number of vectors currently stored in the index."""
        return len(self._metadata)

    def build(self, embeddings: np.ndarray, metadata: list[dict]) -> None:
        """(Re)builds the index from scratch with the given embeddings and their metadata."""
        import faiss

        if embeddings.shape[0] != len(metadata):
            raise ValueError("embeddings and metadata must have the same length")

        dimension = embeddings.shape[1]
        self._index = faiss.IndexFlatIP(dimension)
        self._index.add(embeddings)
        self._metadata = metadata

    def search(self, query_embedding: np.ndarray, top_k: int = 5) -> list[tuple[dict, float]]:
        """Searches for the `top_k` most similar vectors to `query_embedding`."""
        if self._index is None or self.size == 0:
            return []

        query = query_embedding.reshape(1, -1).astype("float32")
        top_k = min(top_k, self.size)
        scores, indices = self._index.search(query, top_k)

        results: list[tuple[dict, float]] = []
        for score, idx in zip(scores[0], indices[0]):
            if idx == -1:
                continue
            results.append((self._metadata[idx], float(score)))
        return results

    def save(self, directory: str | Path) -> None:
        """Persists the index and its metadata to disk."""
        import faiss

        directory = Path(directory)
        directory.mkdir(parents=True, exist_ok=True)

        faiss.write_index(self._index, str(directory / self.INDEX_FILENAME))
        with open(directory / self.METADATA_FILENAME, "w", encoding="utf-8") as f:
            json.dump(self._metadata, f, ensure_ascii=False, indent=2)

    def load(self, directory: str | Path) -> None:
        """Loads a previously persisted index and its metadata from disk."""
        import faiss

        directory = Path(directory)
        index_path = directory / self.INDEX_FILENAME
        metadata_path = directory / self.METADATA_FILENAME

        if not index_path.exists() or not metadata_path.exists():
            raise FileNotFoundError(
                f"No FAISS index found at {directory}. Run `python -m app.rag.ingest` first."
            )

        self._index = faiss.read_index(str(index_path))
        with open(metadata_path, encoding="utf-8") as f:
            self._metadata = json.load(f)
