import { useCallback, useEffect, useState } from 'react';
import { complaintService } from '../services/complaintService';
import { predictionService } from '../services/predictionService';
import { letterService } from '../services/letterService';
import { authorityService } from '../services/authorityService';

/**
 * The backend has no dedicated analytics/dashboard-summary endpoint,
 * so every chart on the Dashboard and Analytics pages is built from
 * the same real records used elsewhere in the app: the complaints
 * list, plus each complaint's predictions/letters/authority
 * recommendations. This hook fetches all of it once (in parallel per
 * complaint) so those two pages don't each re-fetch independently.
 *
 * Each returned array item is the raw backend record with a
 * `.complaint` reference attached, so charts can group by category,
 * status, company, or user without extra lookups.
 */
export function useAnalyticsBundle() {
  const [complaints, setComplaints] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [letters, setLetters] = useState([]);
  const [authorityRecommendations, setAuthorityRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const complaintList = await complaintService.listComplaints();
      setComplaints(complaintList);

      const attach = (items, complaint) => items.map((item) => ({ ...item, complaint }));

      const [predictionLists, letterLists, authorityLists] = await Promise.all([
        Promise.all(
          complaintList.map((c) => predictionService.listPredictions(c.id).then((items) => attach(items, c)))
        ),
        Promise.all(
          complaintList.map((c) => letterService.listLetters(c.id).then((items) => attach(items, c)))
        ),
        Promise.all(
          complaintList.map((c) => authorityService.listRecommendations(c.id).then((items) => attach(items, c)))
        ),
      ]);

      setPredictions(predictionLists.flat());
      setLetters(letterLists.flat());
      setAuthorityRecommendations(authorityLists.flat());
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return {
    complaints,
    predictions,
    letters,
    authorityRecommendations,
    isLoading,
    error,
    refetch: load,
  };
}
