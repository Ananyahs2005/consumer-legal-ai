import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';

/** Runs the Complaint Generation Agent to draft and persist a new letter. */
async function generateLetter(complaintId) {
  const { data } = await axiosInstance.post(ENDPOINTS.LETTERS.GENERATE(complaintId));
  return data;
}

/** Lists generated letters for a complaint. */
async function listLetters(complaintId) {
  const { data } = await axiosInstance.get(ENDPOINTS.LETTERS.LIST(complaintId));
  return data;
}

/** Fetches a single generated letter by ID. */
async function getLetter(letterId) {
  const { data } = await axiosInstance.get(ENDPOINTS.LETTERS.DETAIL(letterId));
  return data;
}

/** Edits a letter's subject/content. */
async function updateLetter(letterId, payload) {
  const { data } = await axiosInstance.put(ENDPOINTS.LETTERS.DETAIL(letterId), payload);
  return data;
}

/** Deletes a generated letter. */
async function deleteLetter(letterId) {
  await axiosInstance.delete(ENDPOINTS.LETTERS.DETAIL(letterId));
}

export const letterService = {
  generateLetter,
  listLetters,
  getLetter,
  updateLetter,
  deleteLetter,
};
