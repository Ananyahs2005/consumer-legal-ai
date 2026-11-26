import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';

/** Runs the Outcome Prediction Agent, persisting the result (replaces any previous prediction). */
async function predictOutcome(complaintId) {
  const { data } = await axiosInstance.post(ENDPOINTS.PREDICTIONS.PREDICT(complaintId));
  return data;
}

/** Lists persisted outcome predictions for a complaint. */
async function listPredictions(complaintId) {
  const { data } = await axiosInstance.get(ENDPOINTS.PREDICTIONS.LIST(complaintId));
  return data;
}

export const predictionService = { predictOutcome, listPredictions };
