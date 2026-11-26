import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';

/**
 * Runs the Legal Retrieval Agent, persisting the top-k matched laws
 * for this complaint (replacing any previous run's results).
 */
async function retrieveLaws(complaintId, topK = 5) {
  const { data } = await axiosInstance.post(ENDPOINTS.RETRIEVED_LAWS.RETRIEVE(complaintId), null, {
    params: { top_k: topK },
  });
  return data;
}

/** Lists laws already retrieved and persisted for a complaint. */
async function listRetrievedLaws(complaintId) {
  const { data } = await axiosInstance.get(ENDPOINTS.RETRIEVED_LAWS.LIST(complaintId));
  return data;
}

export const legalRetrievalService = { retrieveLaws, listRetrievedLaws };
