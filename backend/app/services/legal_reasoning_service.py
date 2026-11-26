"""
Legal reasoning service.

Orchestrates running the Legal Reasoning Agent: enforces ownership,
loads the complaint's retrieved laws (Module 6) and graph context
(Module 7), and runs the agent off the event loop.

Graph context is treated as optional enrichment, not a hard dependency:
if Neo4j is unreachable, reasoning still proceeds using just the
retrieved laws — a temporarily-down graph database shouldn't block the
core reasoning feature.
"""

import asyncio
import logging

from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.legal_reasoning_agent import LegalReasoningAgent
from app.core.exceptions import BadRequestException, ExternalServiceException
from app.graphrag.graph_retriever import GraphContext, GraphRetriever, get_graph_retriever
from app.models.complaint import Complaint
from app.models.user import User
from app.repositories import retrieved_law_repository
from app.schemas.legal_reasoning import LegalReasoningResult
from app.services.complaint_service import get_owned_complaint

logger = logging.getLogger("consumer_legal_ai.services.legal_reasoning")


async def generate_reasoning(
    db: AsyncSession,
    *,
    complaint_id: int,
    current_user: User,
    agent: LegalReasoningAgent | None = None,
    graph_retriever: GraphRetriever | None = None,
) -> tuple[Complaint, LegalReasoningResult]:
    """
    Generates a legal reasoning explanation for a complaint.

    Raises BadRequestException if no laws have been retrieved for this
    complaint yet (the caller should run POST /complaints/{id}/retrieve-laws
    first).
    """
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)

    retrieved_law_records = await retrieved_law_repository.list_by_complaint(db, complaint.id)
    if not retrieved_law_records:
        raise BadRequestException(
            "No laws have been retrieved for this complaint yet. Run "
            "POST /complaints/{id}/retrieve-laws first."
        )

    law_dicts = [
        {
            "law_title": record.law_title,
            "law_section": record.law_section,
            "similarity_score": record.similarity_score,
            "retrieved_text": record.retrieved_text,
        }
        for record in retrieved_law_records
    ]

    graph_context: GraphContext | None = None
    if complaint.category:
        retriever = graph_retriever or get_graph_retriever()
        try:
            graph_context = await retriever.get_context_for_category(complaint.category)
        except ExternalServiceException as exc:
            # Graph enrichment is optional - log and continue without it
            # rather than failing the whole reasoning request.
            logger.warning(
                "Graph context unavailable for complaint %s (category=%s): %s",
                complaint.id, complaint.category, exc.message,
            )
            graph_context = None

    agent = agent or LegalReasoningAgent()
    result = await asyncio.to_thread(agent.reason, complaint.complaint_text, law_dicts, graph_context)

    return complaint, result
