"""
Generated letter service.
"""

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.generated_letter import GeneratedLetter
from app.models.user import User
from app.repositories import generated_letter_repository
from app.schemas.generated_letter import GeneratedLetterCreate, GeneratedLetterUpdate
from app.services.complaint_service import get_owned_complaint


async def create_generated_letter(
    db: AsyncSession, *, complaint_id: int, current_user: User, payload: GeneratedLetterCreate
) -> GeneratedLetter:
    """Creates a generated letter for a complaint, enforcing ownership."""
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    return await generated_letter_repository.create(
        db, complaint_id=complaint.id, subject=payload.subject, letter_content=payload.letter_content
    )


async def list_generated_letters(
    db: AsyncSession, *, complaint_id: int, current_user: User
) -> list[GeneratedLetter]:
    """Lists generated letters for a complaint, enforcing ownership."""
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    return await generated_letter_repository.list_by_complaint(db, complaint.id)


async def get_owned_letter(
    db: AsyncSession, *, letter_id: int, current_user: User
) -> GeneratedLetter:
    """Fetches a single generated letter, enforcing ownership of its parent complaint."""
    letter = await generated_letter_repository.get_by_id(db, letter_id)
    if letter is None:
        raise NotFoundException(f"Generated letter with id {letter_id} not found")
    await get_owned_complaint(db, complaint_id=letter.complaint_id, current_user=current_user)
    return letter


async def update_generated_letter(
    db: AsyncSession, *, letter: GeneratedLetter, payload: GeneratedLetterUpdate
) -> GeneratedLetter:
    """Applies a user edit to a previously generated letter."""
    return await generated_letter_repository.update(
        db, letter, subject=payload.subject, letter_content=payload.letter_content
    )


async def delete_generated_letter(db: AsyncSession, *, letter: GeneratedLetter) -> None:
    """Deletes a generated letter."""
    await generated_letter_repository.delete(db, letter)
