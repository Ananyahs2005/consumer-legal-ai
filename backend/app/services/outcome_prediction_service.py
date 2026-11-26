"""
Outcome prediction service.

Orchestrates running the Outcome Prediction Agent against a complaint:
enforces ownership, runs the (blocking) model inference off the event
loop, and persists the result as a `PredictionResult` — replacing any
prior prediction for that complaint, consistent with the Module 6
pattern for `RetrievedLaw`.
"""

import asyncio

from sqlalchemy.ext.asyncio import AsyncSession

from app.ml.predictor import OutcomePredictor, get_outcome_predictor
from app.models.complaint import Complaint
from app.models.prediction_result import PredictionResult
from app.models.user import User
from app.repositories import prediction_result_repository
from app.services.complaint_service import get_owned_complaint


async def predict_outcome(
    db: AsyncSession,
    *,
    complaint_id: int,
    current_user: User,
    predictor: OutcomePredictor | None = None,
) -> tuple[Complaint, PredictionResult]:
    """
    Runs the Outcome Prediction Agent against a complaint and persists
    the result, replacing any previous prediction for that complaint.

    `predictor` is optional and defaults to the shared `OutcomePredictor`
    (using the trained model on disk) — the parameter exists so tests
    can inject a predictor backed by a fake/in-memory model.
    """
    complaint = await get_owned_complaint(db, complaint_id=complaint_id, current_user=current_user)
    predictor = predictor or get_outcome_predictor()

    prediction_dict = await asyncio.to_thread(predictor.predict, complaint)

    await prediction_result_repository.delete_by_complaint(db, complaint.id)

    record = await prediction_result_repository.create(
        db,
        complaint_id=complaint.id,
        refund_probability=prediction_dict["refund_probability"],
        replacement_probability=prediction_dict["replacement_probability"],
        compensation_probability=prediction_dict["compensation_probability"],
        confidence_score=prediction_dict["confidence_score"],
        explanation=prediction_dict.get("explanation"),
    )

    return complaint, record
