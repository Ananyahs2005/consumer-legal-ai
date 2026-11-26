import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';

/**
 * Runs the full multi-agent pipeline (analysis -> retrieval/prediction/
 * authority -> reasoning/generation) on a complaint in one call. Each
 * step is independently fault-tolerant — check the returned
 * `step_status` map to see which steps actually succeeded.
 */
async function runFullPipeline(complaintId, topKLaws = 5) {
  const { data } = await axiosInstance.post(ENDPOINTS.COORDINATOR.PROCESS(complaintId, topKLaws));
  return data;
}

export const coordinatorService = { runFullPipeline };
