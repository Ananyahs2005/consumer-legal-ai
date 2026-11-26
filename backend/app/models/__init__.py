"""
Models package.

Importing all ORM model modules here ensures they are registered against
`Base.metadata` before `init_db()` calls `create_all`.
"""

from app.models.authority_recommendation import AuthorityRecommendation
from app.models.complaint import Complaint, ComplaintStatus
from app.models.complaint_evidence import ComplaintEvidence
from app.models.complaint_history import ComplaintHistory
from app.models.generated_letter import GeneratedLetter
from app.models.prediction_result import PredictionResult
from app.models.refresh_token import RefreshToken
from app.models.retrieved_law import RetrievedLaw
from app.models.user import User, UserRole

__all__ = [
    "User",
    "UserRole",
    "RefreshToken",
    "Complaint",
    "ComplaintStatus",
    "ComplaintEvidence",
    "RetrievedLaw",
    "GeneratedLetter",
    "PredictionResult",
    "AuthorityRecommendation",
    "ComplaintHistory",
]
