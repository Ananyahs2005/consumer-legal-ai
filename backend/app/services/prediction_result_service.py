"""
Prediction result service.
"""

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.prediction_result import PredictionResult
from app.models.user import User
from app.repositories import prediction_result_repository
from app.schemas.prediction_result import PredictionResultCreate
from app.services.complaint_service import get_owned_complaint


async def create_prediction_result(
    db: AsyncSession, *, complaint_id: int, current_user: User, payload: PredictionResultCreate
) -> PredictionResult:
    """Records a prediction result against a complaint, enforcing ownership."""
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    return await prediction_result_repository.create(
        db,
        complaint_id=complaint.id,
        refund_probability=payload.refund_probability,
        replacement_probability=payload.replacement_probability,
        compensation_probability=payload.compensation_probability,
        confidence_score=payload.confidence_score,
        explanation=payload.explanation,
    )


async def list_prediction_results(
    db: AsyncSession, *, complaint_id: int, current_user: User
) -> list[PredictionResult]:
    """Lists prediction results for a complaint, enforcing ownership."""
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    return await prediction_result_repository.list_by_complaint(db, complaint.id)


async def get_owned_prediction_result(
    db: AsyncSession, *, prediction_id: int, current_user: User
) -> PredictionResult:
    """Fetches a single prediction result, enforcing ownership of its parent complaint."""
    prediction = await prediction_result_repository.get_by_id(db, prediction_id)
    if prediction is None:
        raise NotFoundException(f"Prediction result with id {prediction_id} not found")
    await get_owned_complaint(db, complaint_id=prediction.complaint_id, current_user=current_user)
    return prediction
