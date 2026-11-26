"""
PredictionResult repository.
"""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.prediction_result import PredictionResult


async def create(
    db: AsyncSession,
    *,
    complaint_id: int,
    refund_probability: float | None,
    replacement_probability: float | None,
    compensation_probability: float | None,
    confidence_score: float | None,
    explanation: str | None,
) -> PredictionResult:
    """Persist a new prediction result and return it."""
    prediction = PredictionResult(
        complaint_id=complaint_id,
        refund_probability=refund_probability,
        replacement_probability=replacement_probability,
        compensation_probability=compensation_probability,
        confidence_score=confidence_score,
        explanation=explanation,
    )
    db.add(prediction)
    await db.commit()
    await db.refresh(prediction)
    return prediction


async def get_by_id(db: AsyncSession, prediction_id: int) -> PredictionResult | None:
    """Fetch a single prediction result by its primary key, or None if not found."""
    result = await db.execute(select(PredictionResult).where(PredictionResult.id == prediction_id))
    return result.scalar_one_or_none()


async def list_by_complaint(db: AsyncSession, complaint_id: int) -> list[PredictionResult]:
    """List all prediction results for a given complaint, newest first."""
    result = await db.execute(
        select(PredictionResult)
        .where(PredictionResult.complaint_id == complaint_id)
        .order_by(PredictionResult.predicted_at.desc())
    )
    return list(result.scalars().all())


async def delete_by_complaint(db: AsyncSession, complaint_id: int) -> None:
    """
    Deletes all prediction results for a complaint.

    Used before persisting a fresh prediction run so re-running the
    Outcome Prediction Agent replaces stale results rather than
    accumulating duplicates, consistent with the pattern established for
    RetrievedLaw in Module 6.
    """
    existing = await list_by_complaint(db, complaint_id)
    for record in existing:
        await db.delete(record)
    await db.commit()
