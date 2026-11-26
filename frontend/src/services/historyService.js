import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';

/** Lists the status-transition history of a complaint, oldest first. */
async function listHistory(complaintId) {
  const { data } = await axiosInstance.get(ENDPOINTS.HISTORY.LIST(complaintId));
  return data;
}

export const historyService = { listHistory };
