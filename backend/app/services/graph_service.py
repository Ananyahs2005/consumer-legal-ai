"""
Graph service.

Orchestrates fetching relational graph context for a complaint: enforces
ownership, then looks up the consumer right, remedies, enforcing
authorities, and related laws connected to the complaint's category —
from the Neo4j knowledge graph if it's configured, or automatically
from a locally-built graph (the same curated taxonomy plus the
complaint's own retrieved laws already in SQLite) if it isn't. See
GraphRetriever.get_context_for_category for the fallback logic.
"""

from sqlalchemy.ext.asyncio import AsyncSession

from app.graphrag.graph_retriever import GraphContext, GraphRetriever, get_graph_retriever
from app.models.complaint import Complaint
from app.models.user import User
from app.repositories import retrieved_law_repository
from app.services.complaint_service import get_owned_complaint


async def get_graph_context_for_complaint(
    db: AsyncSession,
    *,
    complaint_id: int,
    current_user: User,
    retriever: GraphRetriever | None = None,
) -> tuple[Complaint, GraphContext]:
    """
    Returns the graph context for a complaint's category.

    If the complaint has no category set yet (e.g. the Complaint
    Analysis Agent from Module 5 hasn't been run on it), returns an
    empty `GraphContext` rather than erroring — there's nothing to look
    up yet, which isn't a failure state.
    """
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    retriever = retriever or get_graph_retriever()

    if not complaint.category:
        return complaint, GraphContext()

    # Already-persisted retrieved laws for this complaint (Module 6),
    # passed through so the local (non-Neo4j) fallback can use real,
    # complaint-specific data for `related_laws` instead of leaving it
    # empty. Ignored entirely when Neo4j is configured and used.
    retrieved_law_records = await retrieved_law_repository.list_by_complaint(db, complaint.id)
    local_related_laws = [
        {"law_id": str(record.id), "title": record.law_title, "section": record.law_section}
        for record in retrieved_law_records
    ]

    context = await retriever.get_context_for_category(
        complaint.category, local_related_laws=local_related_laws
    )
    return complaint, context
