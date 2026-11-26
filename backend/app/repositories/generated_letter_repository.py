"""
GeneratedLetter repository.
"""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.generated_letter import GeneratedLetter


async def create(
    db: AsyncSession, *, complaint_id: int, subject: str, letter_content: str
) -> GeneratedLetter:
    """Persist a new generated letter and return it."""
    letter = GeneratedLetter(complaint_id=complaint_id, subject=subject, letter_content=letter_content)
    db.add(letter)
    await db.commit()
    await db.refresh(letter)
    return letter


async def get_by_id(db: AsyncSession, letter_id: int) -> GeneratedLetter | None:
    """Fetch a single generated letter by its primary key, or None if not found."""
    result = await db.execute(select(GeneratedLetter).where(GeneratedLetter.id == letter_id))
    return result.scalar_one_or_none()


async def list_by_complaint(db: AsyncSession, complaint_id: int) -> list[GeneratedLetter]:
    """List all generated letters for a given complaint, newest first."""
    result = await db.execute(
        select(GeneratedLetter)
        .where(GeneratedLetter.complaint_id == complaint_id)
        .order_by(GeneratedLetter.generated_at.desc())
    )
    return list(result.scalars().all())


async def update(db: AsyncSession, letter: GeneratedLetter, **fields) -> GeneratedLetter:
    """Apply partial updates to a generated letter (e.g. user edits) and persist them."""
    for field_name, value in fields.items():
        if value is not None:
            setattr(letter, field_name, value)
    db.add(letter)
    await db.commit()
    await db.refresh(letter)
    return letter


async def delete(db: AsyncSession, letter: GeneratedLetter) -> None:
    """Delete a generated letter."""
    await db.delete(letter)
    await db.commit()
