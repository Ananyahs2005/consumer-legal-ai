/**
 * Central registry of backend endpoint paths (relative to API_BASE_URL).
 * Keeping these in one place avoids magic strings scattered through
 * service modules. Mirrors app/api/v1/router.py exactly — every path
 * here corresponds to a route that already exists on the backend.
 */
export const ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },

  // Complaint CRUD (app/api/v1/complaints.py)
  COMPLAINTS: {
    BASE: '/complaints',
    DETAIL: (complaintId) => `/complaints/${complaintId}`,
  },

  // Complaint status history (app/api/v1/complaint_history.py)
  HISTORY: {
    LIST: (complaintId) => `/complaints/${complaintId}/history`,
  },

  // Complaint Analysis Agent (app/api/v1/complaint_analysis.py)
  ANALYSIS: {
    ANALYZE: (complaintId) => `/complaints/${complaintId}/analyze`,
  },

  // Legal Retrieval Agent + persisted retrieved-law CRUD
  // (app/api/v1/legal_retrieval.py, app/api/v1/retrieved_laws.py)
  RETRIEVED_LAWS: {
    RETRIEVE: (complaintId) => `/complaints/${complaintId}/retrieve-laws`,
    LIST: (complaintId) => `/complaints/${complaintId}/retrieved-laws`,
  },

  // Legal Reasoning Agent (app/api/v1/legal_reasoning.py) — not persisted
  REASONING: {
    GENERATE: (complaintId) => `/complaints/${complaintId}/reasoning`,
  },

  // Outcome Prediction Agent + persisted prediction CRUD
  // (app/api/v1/outcome_prediction.py, app/api/v1/prediction_results.py)
  PREDICTIONS: {
    PREDICT: (complaintId) => `/complaints/${complaintId}/predict-outcome`,
    LIST: (complaintId) => `/complaints/${complaintId}/predictions`,
  },

  // Complaint Generation Agent + persisted letter CRUD
  // (app/api/v1/complaint_generation.py, app/api/v1/generated_letters.py)
  LETTERS: {
    GENERATE: (complaintId) => `/complaints/${complaintId}/generate-letter`,
    LIST: (complaintId) => `/complaints/${complaintId}/letters`,
    DETAIL: (letterId) => `/complaints/letters/${letterId}`,
  },

  // Authority Recommendation Agent + persisted recommendation CRUD
  // (app/api/v1/authority_recommendation_agent.py, app/api/v1/authority_recommendations.py)
  AUTHORITY: {
    RECOMMEND: (complaintId) => `/complaints/${complaintId}/recommend-authorities`,
    LIST: (complaintId) => `/complaints/${complaintId}/authority-recommendations`,
  },

  // Knowledge graph context (app/api/v1/graph.py)
  GRAPH: {
    CONTEXT: (complaintId) => `/complaints/${complaintId}/graph-context`,
  },

  // Evidence upload/OCR (app/api/v1/evidence.py, app/api/v1/ocr.py)
  EVIDENCE: {
    LIST: (complaintId) => `/complaints/${complaintId}/evidence`,
    UPLOAD: (complaintId) => `/complaints/${complaintId}/evidence`,
    DETAIL: (evidenceId) => `/complaints/evidence/${evidenceId}`,
    EXTRACT_TEXT: (evidenceId) => `/complaints/evidence/${evidenceId}/extract-text`,
  },

  // Coordinator Agent — runs the full pipeline in one call
  // (app/api/v1/coordinator.py)
  COORDINATOR: {
    PROCESS: (complaintId, topKLaws) =>
      `/complaints/${complaintId}/process${topKLaws ? `?top_k_laws=${topKLaws}` : ''}`,
  },
};
