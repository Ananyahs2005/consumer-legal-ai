import { useCallback, useEffect, useState } from 'react';
import { complaintService } from '../services/complaintService';

/**
 * The backend only exposes per-complaint list endpoints for letters,
 * predictions, and authority recommendations (e.g.
 * GET /complaints/{id}/letters) — there's no "all letters for this
 * user" endpoint. To build an aggregate page honestly (no mocked
 * data), this fetches the real complaint list, then fetches each
 * complaint's sub-resource in parallel and flattens the results,
 * attaching the parent complaint for context (category, company,
 * status) so the page can show/filter by it.
 *
 * @param {(complaintId: number) => Promise<Array>} fetchResource
 */
export function useAggregatedComplaintResource(fetchResource) {
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const complaints = await complaintService.listComplaints();
      const perComplaint = await Promise.all(
        complaints.map(async (complaint) => {
          const items = await fetchResource(complaint.id);
          return items.map((item) => ({ ...item, complaint }));
        })
      );
      setRows(perComplaint.flat());
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { rows, isLoading, error, refetch: load };
}
