"""
Prediction result API routes.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.prediction_result import PredictionResult
from app.models.user import User
from app.schemas.prediction_result import PredictionResultCreate, PredictionResultResponse
from app.services import prediction_result_service

router = APIRouter()


@router.post(
    "/{complaint_id}/predictions",
    response_model=PredictionResultResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Record an outcome prediction for a complaint",
)
async def create_prediction_result(
    complaint_id: int,
    payload: PredictionResultCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> PredictionResult:
    return await prediction_result_service.create_prediction_result(
        db, complaint_id=complaint_id, current_user=current_user, payload=payload
    )


@router.get(
    "/{complaint_id}/predictions",
    response_model=list[PredictionResultResponse],
    summary="List outcome predictions for a complaint",
)
async def list_prediction_results(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> list[PredictionResult]:
    return await prediction_result_service.list_prediction_results(
        db, complaint_id=complaint_id, current_user=current_user
    )
