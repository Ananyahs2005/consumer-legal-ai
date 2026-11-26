"""
Complaint repository.
"""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.complaint import Complaint


async def create(
    db: AsyncSession,
    *,
    user_id: int,
    complaint_text: str,
    category: str | None,
    company_name: str | None,
    product_or_service: str | None,
    complaint_date,
) -> Complaint:
    """Persist a new complaint and return the created record."""
    complaint = Complaint(
        user_id=user_id,
        complaint_text=complaint_text,
        category=category,
        company_name=company_name,
        product_or_service=product_or_service,
        complaint_date=complaint_date,
    )
    db.add(complaint)
    await db.commit()
    await db.refresh(complaint)
    return complaint


async def get_by_id(db: AsyncSession, complaint_id: int) -> Complaint | None:
    """Fetch a single complaint by its primary key, or None if not found."""
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    return result.scalar_one_or_none()


async def list_by_user(db: AsyncSession, user_id: int) -> list[Complaint]:
    """List all complaints belonging to a specific user, newest first."""
    result = await db.execute(
        select(Complaint)
        .where(Complaint.user_id == user_id)
        .order_by(Complaint.created_at.desc())
    )
    return list(result.scalars().all())


async def list_all(db: AsyncSession) -> list[Complaint]:
    """List all complaints across all users (admin use only), newest first."""
    result = await db.execute(select(Complaint).order_by(Complaint.created_at.desc()))
    return list(result.scalars().all())


async def update(db: AsyncSession, complaint: Complaint, **fields) -> Complaint:
    """Apply partial updates to a complaint and persist them."""
    for field_name, value in fields.items():
        if value is not None:
            setattr(complaint, field_name, value)
    db.add(complaint)
    await db.commit()
    await db.refresh(complaint)
    return complaint


async def delete(db: AsyncSession, complaint: Complaint) -> None:
    """Delete a complaint (cascades to all dependent child records)."""
    await db.delete(complaint)
    await db.commit()
