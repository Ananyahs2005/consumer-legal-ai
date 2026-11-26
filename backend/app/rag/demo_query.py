"""
RAG demo query CLI.

Run with:
    python -m app.rag.demo_query "your question here"
"""

import sys

from app.rag.retriever import legal_retriever


def main() -> None:
    if len(sys.argv) < 2:
        print('Usage: python -m app.rag.demo_query "your question here"')
        sys.exit(1)

    query = " ".join(sys.argv[1:])
    print(f"Query: {query}\n")

    results = legal_retriever.retrieve(query, top_k=3)
    if not results:
        print("No results found.")
        return

    for rank, chunk in enumerate(results, start=1):
        print(f"[{rank}] score={chunk.similarity_score}  {chunk.law_title} ({chunk.law_section})")
        print(f"    source: {chunk.source}")
        print(f"    {chunk.retrieved_text[:200]}...")
        print()


if __name__ == "__main__":
    main()
