from fastapi import APIRouter

from app.api.v1 import (
    auth,
    authority_recommendation_agent,
    authority_recommendations,
    complaint_analysis,
    complaint_generation,
    complaint_history,
    complaints,
    coordinator,
    evidence,
    generated_letters,
    graph,
    legal_reasoning,
    legal_retrieval,
    ocr,
    outcome_prediction,
    prediction_results,
    retrieved_laws,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(complaints.router, prefix="/complaints", tags=["Complaints"])
api_router.include_router(coordinator.router, prefix="/complaints", tags=["Coordinator"])
api_router.include_router(complaint_history.router, prefix="/complaints", tags=["Complaint History"])
api_router.include_router(complaint_analysis.router, prefix="/complaints", tags=["Complaint Analysis"])
api_router.include_router(legal_retrieval.router, prefix="/complaints", tags=["Legal Retrieval"])
api_router.include_router(legal_reasoning.router, prefix="/complaints", tags=["Legal Reasoning"])
api_router.include_router(outcome_prediction.router, prefix="/complaints", tags=["Outcome Prediction"])
api_router.include_router(complaint_generation.router, prefix="/complaints", tags=["Complaint Generation"])
api_router.include_router(
    authority_recommendation_agent.router, prefix="/complaints", tags=["Authority Recommendation Agent"]
)
api_router.include_router(graph.router, prefix="/complaints", tags=["Knowledge Graph"])
api_router.include_router(retrieved_laws.router, prefix="/complaints", tags=["Retrieved Laws"])
api_router.include_router(ocr.router, prefix="/complaints", tags=["OCR"])
api_router.include_router(generated_letters.router, prefix="/complaints", tags=["Generated Letters"])
api_router.include_router(prediction_results.router, prefix="/complaints", tags=["Prediction Results"])
api_router.include_router(
    authority_recommendations.router, prefix="/complaints", tags=["Authority Recommendations"]
)
api_router.include_router(evidence.router, prefix="/complaints", tags=["Complaint Evidence"])

# ------------------------------------------------------------------
# Remaining specification items not yet built: the React frontend
# (Modules 14-17).
# ------------------------------------------------------------------
