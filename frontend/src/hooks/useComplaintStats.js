import { useMemo } from 'react';

/**
 * Computes summary statistics from a real complaints array — total
 * count, breakdowns by status/category, and the most recent entries.
 * Pure client-side aggregation of already-fetched backend data (the
 * backend has no dedicated stats/analytics endpoint), used by the
 * Dashboard, Analytics, and Admin Dashboard pages.
 */
export function useComplaintStats(complaints) {
  return useMemo(() => {
    const list = complaints || [];

    const byStatus = {};
    const byCategory = {};

    list.forEach((c) => {
      const status = c.status || 'unknown';
      byStatus[status] = (byStatus[status] || 0) + 1;

      const category = c.category || 'Uncategorized';
      byCategory[category] = (byCategory[category] || 0) + 1;
    });

    const recent = [...list]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 5);

    return {
      total: list.length,
      byStatus,
      byCategory,
      recent,
    };
  }, [complaints]);
}
