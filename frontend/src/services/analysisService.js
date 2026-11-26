import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';

/**
 * Runs the Complaint Analysis Agent on a complaint. Not persisted as
 * its own record — the backend only auto-fills empty category/company
 * name/product fields on the complaint itself, so the full structured
 * result (issue_summary, key_entities, etc.) only exists for the
 * duration of this response.
 */
async function analyzeComplaint(complaintId) {
  const { data } = await axiosInstance.post(ENDPOINTS.ANALYSIS.ANALYZE(complaintId));
  return data; // { complaint, analysis }
}

export const analysisService = { analyzeComplaint };
