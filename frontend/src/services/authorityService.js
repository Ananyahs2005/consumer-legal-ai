import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';

/**
 * Runs the Authority Recommendation Agent. Requires the complaint to
 * already have a category set (run analysis first if it doesn't).
 * Replaces any previous agent-generated recommendations.
 */
async function recommendAuthorities(complaintId) {
  const { data } = await axiosInstance.post(ENDPOINTS.AUTHORITY.RECOMMEND(complaintId));
  return data;
}

/** Lists persisted authority recommendations for a complaint. */
async function listRecommendations(complaintId) {
  const { data } = await axiosInstance.get(ENDPOINTS.AUTHORITY.LIST(complaintId));
  return data;
}

export const authorityService = { recommendAuthorities, listRecommendations };
