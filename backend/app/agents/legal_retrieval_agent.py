"""
Legal Retrieval Agent.
"""

from app.agents.base_agent import BaseAgent
from app.rag.retriever import LegalRetriever, RetrievedChunk, legal_retriever
from app.schemas.complaint_analysis import ComplaintAnalysisResult


class LegalRetrievalAgent(BaseAgent):
    """Retrieves the legal knowledge base entries most relevant to a complaint."""

    def __init__(self, retriever: LegalRetriever | None = None, llm_provider=None) -> None:
        super().__init__(llm_provider)
        self.retriever = retriever or legal_retriever

    def run(
        self, query_or_analysis: str | ComplaintAnalysisResult, top_k: int = 5
    ) -> list[RetrievedChunk]:
        """Retrieves the `top_k` most relevant legal knowledge chunks for the given input."""
        query = self._resolve_query(query_or_analysis)
        return self.retriever.retrieve(query, top_k=top_k)

    @staticmethod
    def _resolve_query(query_or_analysis: str | ComplaintAnalysisResult) -> str:
        """Builds a search query string from either a raw string or a ComplaintAnalysisResult."""
        if isinstance(query_or_analysis, str):
            return query_or_analysis

        if isinstance(query_or_analysis, ComplaintAnalysisResult):
            parts = [p for p in (query_or_analysis.category, query_or_analysis.issue_summary) if p]
            if query_or_analysis.key_entities:
                parts.append(", ".join(query_or_analysis.key_entities))
            return ". ".join(parts)

        raise TypeError(
            f"LegalRetrievalAgent.run() expects a str or ComplaintAnalysisResult, "
            f"got {type(query_or_analysis).__name__}"
        )
