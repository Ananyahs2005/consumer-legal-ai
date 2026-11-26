import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';

/** Uploads an evidence file for a complaint (multipart/form-data). */
async function uploadEvidence(complaintId, file) {
  const formData = new FormData();
  formData.append('file', file);
  // The axios instance defaults to 'Content-Type: application/json'.
  // For FormData, that header must come from the browser instead (it
  // includes the multipart boundary) — setting it to undefined here
  // overrides the instance default and lets axios/the browser fill it in.
  const { data } = await axiosInstance.post(ENDPOINTS.EVIDENCE.UPLOAD(complaintId), formData, {
    headers: { 'Content-Type': undefined },
  });
  return data;
}

/** Lists evidence files attached to a complaint. */
async function listEvidence(complaintId) {
  const { data } = await axiosInstance.get(ENDPOINTS.EVIDENCE.LIST(complaintId));
  return data;
}

/** Deletes an evidence file. */
async function deleteEvidence(evidenceId) {
  await axiosInstance.delete(ENDPOINTS.EVIDENCE.DETAIL(evidenceId));
}

/** Runs OCR/text extraction on an already-uploaded evidence file. */
async function extractText(evidenceId) {
  const { data } = await axiosInstance.post(ENDPOINTS.EVIDENCE.EXTRACT_TEXT(evidenceId));
  return data;
}

export const evidenceService = {
  uploadEvidence,
  listEvidence,
  deleteEvidence,
  extractText,
};
