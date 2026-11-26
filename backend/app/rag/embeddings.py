"""
Embedding generation.
"""

import numpy as np

from app.core.config import settings

_model = None


def get_embedding_model():
    """Returns the shared SentenceTransformer instance, loading it on first use."""
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer

        _model = SentenceTransformer(settings.EMBEDDING_MODEL_NAME)
    return _model


def embed_texts(texts: list[str]) -> np.ndarray:
    """Embeds a batch of texts, returning an (n, dim) float32 array of L2-normalized vectors."""
    model = get_embedding_model()
    embeddings = model.encode(
        texts,
        convert_to_numpy=True,
        normalize_embeddings=True,
        show_progress_bar=False,
    )
    return embeddings.astype("float32")


def embed_query(query: str) -> np.ndarray:
    """Embeds a single query string, returning a (dim,) float32 vector."""
    return embed_texts([query])[0]
