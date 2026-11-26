"""
Outcome predictor.

Loads the persisted trained 3-class outcome prediction pipeline
and produces outcome probabilities for a Complaint.
"""

from pathlib import Path

import numpy as np

from app.core.exceptions import ExternalServiceException
from app.ml.constants import (
    MODEL_FILENAME,
    TARGET_MONETARY_RELIEF,
    TARGET_NON_MONETARY_RELIEF,
)
from app.ml.preprocessing import build_feature_frame_from_complaint
from app.models.complaint import Complaint


MODEL_DIR = Path(__file__).resolve().parents[2] / "data" / "ml_models"


class OutcomePredictor:
    """Produces outcome predictions for a complaint."""

    def __init__(self, model_path: Path | None = None) -> None:
        self._model_path = model_path or (MODEL_DIR / MODEL_FILENAME)
        self._pipeline = None

    def _get_pipeline(self):
        if self._pipeline is None:
            if not self._model_path.exists():
                raise ExternalServiceException(
                    "No trained outcome prediction model found. "
                    "Run `python -m app.ml.fetch_dataset --limit 100000` "
                    "followed by `python -m app.ml.train_outcome_model`."
                )

            import joblib

            self._pipeline = joblib.load(self._model_path)

        return self._pipeline

    def predict(self, complaint: Complaint) -> dict:
        """
        Predicts the three-class outcome for a complaint.

        Classes:
            - no_relief_or_other
            - non_monetary_relief
            - monetary_relief

        Converts LinearSVC decision scores into normalized
        probabilities using softmax.
        """

        pipeline = self._get_pipeline()

        feature_frame = build_feature_frame_from_complaint(
            complaint
        )

        # -----------------------------------------------------
        # GET MODEL SCORES / PROBABILITIES
        # -----------------------------------------------------

        if hasattr(pipeline, "predict_proba"):
            probabilities = pipeline.predict_proba(
                feature_frame
            )[0]

        elif hasattr(pipeline, "decision_function"):
            decision_scores = pipeline.decision_function(
                feature_frame
            )[0]

            # Convert LinearSVC decision scores to
            # normalized probability-like values.
            decision_scores = np.asarray(
                decision_scores,
                dtype=float
            )

            exp_scores = np.exp(
                decision_scores - np.max(decision_scores)
            )

            probabilities = (
                exp_scores / exp_scores.sum()
            )

        else:
            raise ExternalServiceException(
                "The trained outcome model does not support "
                "probability or decision-score prediction."
            )

        # -----------------------------------------------------
        # CLASS LABELS
        # -----------------------------------------------------

        class_labels = list(
            pipeline.classes_
        )

        prob_by_class = dict(
            zip(
                class_labels,
                probabilities
            )
        )

        # -----------------------------------------------------
        # THREE OUTCOME PROBABILITIES
        # -----------------------------------------------------

        monetary_relief_prob = float(
            prob_by_class.get(
                TARGET_MONETARY_RELIEF,
                0.0
            )
        )

        non_monetary_relief_prob = float(
            prob_by_class.get(
                TARGET_NON_MONETARY_RELIEF,
                0.0
            )
        )

        # -----------------------------------------------------
        # PREDICTED CLASS
        # -----------------------------------------------------

        predicted_index = int(
            np.argmax(probabilities)
        )

        predicted_class = class_labels[
            predicted_index
        ]

        confidence_score = float(
            probabilities[predicted_index]
        )

        # -----------------------------------------------------
        # EXPLANATION
        # -----------------------------------------------------

        explanation = self._safe_explain(
            pipeline,
            feature_frame,
            predicted_class
        )

        # -----------------------------------------------------
        # RETURN RESULT
        # -----------------------------------------------------

        return {
            "refund_probability": round(
                monetary_relief_prob,
                4
            ),

            "replacement_probability": round(
                non_monetary_relief_prob,
                4
            ),

            "compensation_probability": round(
                monetary_relief_prob,
                4
            ),

            "confidence_score": round(
                confidence_score,
                4
            ),

            "explanation": explanation,
        }

    @staticmethod
    def _safe_explain(
        pipeline,
        feature_frame,
        predicted_class: str
    ) -> str:

        try:
            from app.ml.explainer import (
                explain_prediction
            )

            return explain_prediction(
                pipeline,
                feature_frame,
                predicted_class
            )

        except Exception:
            return (
                "Prediction explanation could not be "
                "generated for this complaint."
            )


_default_predictor: OutcomePredictor | None = None


def get_outcome_predictor() -> OutcomePredictor:
    """Returns the shared default OutcomePredictor instance."""

    global _default_predictor

    if _default_predictor is None:
        _default_predictor = OutcomePredictor()

    return _default_predictor