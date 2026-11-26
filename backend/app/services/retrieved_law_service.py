"""
Retrieved law service.
"""

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.retrieved_law import RetrievedLaw
from app.models.user import User
from app.repositories import retrieved_law_repository
from app.schemas.retrieved_law import RetrievedLawCreate
from app.services.complaint_service import get_owned_complaint


async def create_retrieved_law(
    db: AsyncSession, *, complaint_id: int, current_user: User, payload: RetrievedLawCreate
) -> RetrievedLaw:
    """Records a retrieved law against a complaint, enforcing ownership."""
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    return await retrieved_law_repository.create(
        db,
        complaint_id=complaint.id,
        law_title=payload.law_title,
        law_section=payload.law_section,
        source=payload.source,
        similarity_score=payload.similarity_score,
        retrieved_text=payload.retrieved_text,
    )


async def list_retrieved_laws(
    db: AsyncSession, *, complaint_id: int, current_user: User
) -> list[RetrievedLaw]:
    """Lists retrieved laws for a complaint, enforcing ownership."""
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    return await retrieved_law_repository.list_by_complaint(db, complaint.id)


async def get_owned_retrieved_law(
    db: AsyncSession, *, retrieved_law_id: int, current_user: User
) -> RetrievedLaw:
    """Fetches a single retrieved law, enforcing ownership of its parent complaint."""
    retrieved_law = await retrieved_law_repository.get_by_id(db, retrieved_law_id)
    if retrieved_law is None:
        raise NotFoundException(f"Retrieved law with id {retrieved_law_id} not found")
    await get_owned_complaint(db, complaint_id=retrieved_law.complaint_id, current_user=current_user)
    return retrieved_law
