"""
GraphRAG ingestion script.

Sets up Neo4j constraints, ingests the static taxonomy (Consumer Rights,
Authorities, Remedies), and creates Law nodes from the same datasets
used by Module 4's FAISS ingestion.

Requires a configured, reachable Neo4j AuraDB instance — set NEO4J_URI,
NEO4J_USERNAME, and NEO4J_PASSWORD in your .env file first (see
.env.example).

Run with:
    python -m app.graphrag.ingest_graph
"""

import asyncio
import sys
from pathlib import Path

from app.core.exceptions import ExternalServiceException
from app.graphrag.graph_builder import GraphBuilder
from app.graphrag.neo4j_client import get_neo4j_client
from app.rag.chunking import load_all_datasets

DATASETS_DIR = Path(__file__).resolve().parents[2] / "datasets"


async def ingest() -> None:
    """Runs the full graph ingestion pipeline: constraints -> taxonomy -> law nodes."""
    print(f"Loading datasets from: {DATASETS_DIR}")
    records = load_all_datasets(DATASETS_DIR)
    print(f"Loaded {len(records)} source records.")

    builder = GraphBuilder()

    try:
        print("Setting up uniqueness constraints...")
        await builder.setup_constraints()

        print("Ingesting taxonomy (Consumer Rights, Authorities, Remedies)...")
        await builder.ingest_taxonomy()

        print("Ingesting Law nodes and relationships...")
        count = await builder.ingest_laws(records)
        print(f"Created/updated {count} Law nodes.")
    except ExternalServiceException as exc:
        print(f"ERROR: {exc.message}", file=sys.stderr)
        sys.exit(1)
    finally:
        await get_neo4j_client().close()

    print("Graph ingestion complete.")


if __name__ == "__main__":
    asyncio.run(ingest())
