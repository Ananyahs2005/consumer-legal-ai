"""
Complaint generation service.

Orchestrates running the Complaint Generation Agent: enforces ownership,
gathers the complaint's retrieved laws (Module 6, optional — an empty
list still produces a reasonable letter, just without specific legal
citations), runs the agent off the event loop, and persists a NEW
`GeneratedLetter` record.

Unlike Module 6/9's "replace stale results" pattern, generation
intentionally does NOT delete prior letters — a complaint may
legitimately have multiple letter drafts/versions (Module 3's CRUD API
already supports this), and the user chooses which to keep/edit/send.
"""

import asyncio

from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.complaint_generation_agent import ComplaintGenerationAgent
from app.models.complaint import Complaint
from app.models.generated_letter import GeneratedLetter
from app.models.user import User
from app.repositories import generated_letter_repository, retrieved_law_repository
from app.services.complaint_service import get_owned_complaint


async def generate_letter(
    db: AsyncSession,
    *,
    complaint_id: int,
    current_user: User,
    agent: ComplaintGenerationAgent | None = None,
) -> tuple[Complaint, GeneratedLetter]:
    """
    Generates a new formal complaint letter draft for a complaint and
    persists it. Does not affect any previously generated letters.
    """
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    agent = agent or ComplaintGenerationAgent()

    retrieved_law_records = await retrieved_law_repository.list_by_complaint(db, complaint.id)
    law_dicts = [
        {
            "law_title": record.law_title,
            "law_section": record.law_section,
            "retrieved_text": record.retrieved_text,
        }
        for record in retrieved_law_records
    ]

    draft = await asyncio.to_thread(
        agent.generate,
        complaint.complaint_text,
        complaint.company_name,
        complaint.product_or_service,
        complaint.category,
        law_dicts,
    )

    letter_content = f"{draft.letter_body}\n\nRelief Requested:\n{draft.relief_requested}"

    record = await generated_letter_repository.create(
        db, complaint_id=complaint.id, subject=draft.subject, letter_content=letter_content
    )

    return complaint, record
