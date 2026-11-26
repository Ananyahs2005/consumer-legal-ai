"""
Legal retrieval service.
"""

from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.legal_retrieval_agent import LegalRetrievalAgent
from app.models.complaint import Complaint
from app.models.retrieved_law import RetrievedLaw
from app.models.user import User
from app.repositories import retrieved_law_repository
from app.services.complaint_service import get_owned_complaint

DEFAULT_TOP_K = 5


def _build_query(complaint: Complaint) -> str:
    """Builds a search query from a complaint's existing data."""
    parts = [complaint.category] if complaint.category else []
    parts.append(complaint.complaint_text)
    return ". ".join(parts)


async def retrieve_laws_for_complaint(
    db: AsyncSession,
    *,
    complaint_id: int,
    current_user: User,
    top_k: int = DEFAULT_TOP_K,
    agent: LegalRetrievalAgent | None = None,
) -> tuple[Complaint, list[RetrievedLaw]]:
    """
    Runs the Legal Retrieval Agent against a complaint and persists the
    results, replacing any previous retrieval results for that complaint.
    """
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    agent = agent or LegalRetrievalAgent()

    query = _build_query(complaint)
    retrieved_chunks = agent.run(query, top_k=top_k)

    await retrieved_law_repository.delete_by_complaint(db, complaint.id)

    persisted: list[RetrievedLaw] = []
    for chunk in retrieved_chunks:
        record = await retrieved_law_repository.create(
            db,
            complaint_id=complaint.id,
            law_title=chunk.law_title,
            law_section=chunk.law_section,
            source=chunk.source,
            similarity_score=chunk.similarity_score,
            retrieved_text=chunk.retrieved_text,
        )
        persisted.append(record)

    return complaint, persisted
