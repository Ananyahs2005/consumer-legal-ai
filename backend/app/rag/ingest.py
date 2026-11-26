"""
RAG ingestion script.

Run with:
    python -m app.rag.ingest            # builds the index, or loads it if one already exists
    python -m app.rag.ingest --force    # rebuilds even if an index already exists
"""

import argparse
import sys
import time
from pathlib import Path

from app.core.config import settings
from app.rag.chunking import build_chunks_from_records, load_all_datasets
from app.rag.embeddings import embed_texts
from app.rag.faiss_store import FaissVectorStore

# datasets/ lives inside backend/, alongside the app/ package
DATASETS_DIR = Path(__file__).resolve().parents[2] / "datasets"


def _existing_index_path(index_dir: str) -> Path | None:
    """Returns the index directory if a previously-built index is already there, else None."""
    directory = Path(index_dir)
    index_file = directory / FaissVectorStore.INDEX_FILENAME
    metadata_file = directory / FaissVectorStore.METADATA_FILENAME
    if index_file.exists() and metadata_file.exists():
        return directory
    return None


def ingest(force: bool = False) -> None:
    """Runs the full ingestion pipeline: load -> chunk -> embed -> index -> persist.

    If a FAISS index already exists at `settings.FAISS_INDEX_DIR`, this loads it
    instead of rebuilding it from scratch, unless `force=True`.
    """
    existing = _existing_index_path(settings.FAISS_INDEX_DIR)
    if existing and not force:
        store = FaissVectorStore()
        store.load(existing)
        print(f"FAISS index already exists at {existing} ({store.size} vectors) - loaded it instead of rebuilding.")
        print("Run with --force to rebuild it from the datasets instead.")
        return

    print(f"Loading datasets from: {DATASETS_DIR}")
    if not DATASETS_DIR.exists():
        print(f"ERROR: datasets directory not found at {DATASETS_DIR}", file=sys.stderr)
        sys.exit(1)

    records = load_all_datasets(DATASETS_DIR)
    print(f"Loaded {len(records)} source records.")

    chunks = build_chunks_from_records(records)
    print(f"Produced {len(chunks)} chunks after splitting oversized entries.")

    texts = [chunk.text for chunk in chunks]
    print(
        f"Generating embeddings using model: {settings.EMBEDDING_MODEL_NAME} "
        "(first run downloads the model)..."
    )
    start = time.time()
    embeddings = embed_texts(texts)
    elapsed = time.time() - start
    print(
        f"Generated {embeddings.shape[0]} embeddings of dimension "
        f"{embeddings.shape[1]} in {elapsed:.1f}s."
    )

    metadata = [
        {
            "chunk_id": chunk.chunk_id,
            "source_id": chunk.source_id,
            "title": chunk.title,
            "section": chunk.section,
            "category": chunk.category,
            "text": chunk.text,
            "source_name": chunk.source_name,
            "source_url": chunk.source_url,
        }
        for chunk in chunks
    ]

    store = FaissVectorStore()
    store.build(embeddings, metadata)
    store.save(settings.FAISS_INDEX_DIR)

    print(f"FAISS index built with {store.size} vectors and saved to: {settings.FAISS_INDEX_DIR}")
    print("Ingestion complete.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build (or load) the RAG FAISS index.")
    parser.add_argument(
        "--force",
        action="store_true",
        help="Rebuild the index even if one already exists at FAISS_INDEX_DIR.",
    )
    args = parser.parse_args()
    ingest(force=args.force)
