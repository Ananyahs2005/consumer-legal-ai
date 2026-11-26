"""
Complaint analysis service.
"""

import asyncio

from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.complaint_analysis_agent import ComplaintAnalysisAgent
from app.models.complaint import Complaint
from app.models.user import User
from app.repositories import complaint_repository
from app.schemas.complaint_analysis import ComplaintAnalysisResult
from app.services.complaint_service import get_owned_complaint


async def analyze_complaint(
    db: AsyncSession,
    *,
    complaint_id: int,
    current_user: User,
    agent: ComplaintAnalysisAgent | None = None,
) -> tuple[Complaint, ComplaintAnalysisResult]:
    """
    Runs the Complaint Analysis Agent against a complaint's text and
    auto-fills any of category/company_name/product_or_service that the
    complaint doesn't already have set.
    """
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    agent = agent or ComplaintAnalysisAgent()

    result = await asyncio.to_thread(agent.analyze, complaint.complaint_text)

    update_fields: dict[str, str] = {}
    if result.category and not complaint.category:
        update_fields["category"] = result.category
    if result.company_name and not complaint.company_name:
        update_fields["company_name"] = result.company_name
    if result.product_or_service and not complaint.product_or_service:
        update_fields["product_or_service"] = result.product_or_service

    if update_fields:
        complaint = await complaint_repository.update(db, complaint, **update_fields)

    return complaint, result
