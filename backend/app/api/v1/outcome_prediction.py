"""
Outcome prediction API route.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.prediction_result import PredictionResult
from app.models.user import User
from app.schemas.prediction_result import PredictionResultResponse
from app.services import outcome_prediction_service

router = APIRouter()


@router.post(
    "/{complaint_id}/predict-outcome",
    response_model=PredictionResultResponse,
    summary="Run the Outcome Prediction Agent on a complaint",
)
async def predict_outcome(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> PredictionResult:
    """
    Predicts refund/replacement/compensation probabilities for a
    complaint using the trained outcome prediction model, and persists
    the result — replacing any previous prediction for this complaint.
    """
    _complaint, prediction = await outcome_prediction_service.predict_outcome(
        db, complaint_id=complaint_id, current_user=current_user
    )
    return prediction
