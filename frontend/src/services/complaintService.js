import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';

/** Submits a new complaint. Payload maps 1:1 to the backend's ComplaintCreate schema. */
async function createComplaint(payload) {
  const { data } = await axiosInstance.post(ENDPOINTS.COMPLAINTS.BASE, payload);
  return data;
}

/** Lists complaints visible to the caller (own complaints, or all of them for admins). */
async function listComplaints() {
  const { data } = await axiosInstance.get(ENDPOINTS.COMPLAINTS.BASE);
  return data;
}

/** Fetches a single complaint by ID. */
async function getComplaint(complaintId) {
  const { data } = await axiosInstance.get(ENDPOINTS.COMPLAINTS.DETAIL(complaintId));
  return data;
}

/** Applies a partial update to a complaint (text, category, status, etc.). */
async function updateComplaint(complaintId, payload) {
  const { data } = await axiosInstance.put(ENDPOINTS.COMPLAINTS.DETAIL(complaintId), payload);
  return data;
}

/** Deletes a complaint and all of its dependent records. */
async function deleteComplaint(complaintId) {
  await axiosInstance.delete(ENDPOINTS.COMPLAINTS.DETAIL(complaintId));
}

export const complaintService = {
  createComplaint,
  listComplaints,
  getComplaint,
  updateComplaint,
  deleteComplaint,
};
