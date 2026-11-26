"""
Graph context API route.

Returns relational legal context (consumer right, remedies, enforcing
authorities, related laws) for a complaint, sourced from the Neo4j
knowledge graph — the data source for the "Knowledge Graph" dashboard.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.graph_context import GraphContextResponse
from app.services import graph_service

router = APIRouter()


@router.get(
    "/{complaint_id}/graph-context",
    response_model=GraphContextResponse,
    summary="Get relational graph context (rights, authorities, remedies) for a complaint",
)
async def get_graph_context(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> GraphContextResponse:
    """
    Returns the consumer right, remedies, enforcing authorities, and
    related laws connected to the complaint's category in the knowledge
    graph. Returns empty fields (not an error) if the complaint has no
    category set yet.
    """
    complaint, context = await graph_service.get_graph_context_for_complaint(
        db, complaint_id=complaint_id, current_user=current_user
    )
    return GraphContextResponse(
        complaint_id=complaint.id,
        consumer_right=context.consumer_right,
        right_description=context.right_description,
        remedies=context.remedies,
        authorities=context.authorities,
        related_laws=context.related_laws,
    )
