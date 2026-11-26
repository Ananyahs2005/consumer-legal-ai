import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';

/**
 * Fetches relational graph context (consumer right, remedies,
 * authorities, related laws) for a complaint from the Neo4j-backed
 * knowledge graph. Returns empty fields (not an error) if the
 * complaint has no category yet. The visualization for this data is
 * built in Module 16 — this service exists now so that page's fetch
 * logic is ready.
 */
async function getGraphContext(complaintId) {
  const { data } = await axiosInstance.get(ENDPOINTS.GRAPH.CONTEXT(complaintId));
  return data;
}

export const graphService = { getGraphContext };
