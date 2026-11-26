import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';

/**
 * Runs the Legal Reasoning Agent. Not persisted by the backend — it's
 * computed fresh on every call, and requires laws to have already
 * been retrieved for the complaint (400 error otherwise).
 */
async function generateReasoning(complaintId) {
  const { data } = await axiosInstance.post(ENDPOINTS.REASONING.GENERATE(complaintId));
  return data; // { complaint_id, reasoning }
}

export const reasoningService = { generateReasoning };
