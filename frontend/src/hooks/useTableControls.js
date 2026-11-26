import { useMemo, useState } from 'react';

/**
 * Client-side search + sort + filter + pagination over an in-memory
 * array. The backend's list endpoints (GET /complaints,
 * GET /complaints/{id}/letters, etc.) don't take query params for
 * this, so pages that need it apply it here after fetching the full
 * list — the data itself is always real, this just slices/orders it.
 *
 * @param {Array} rows - the full, unfiltered array of items.
 * @param {Object} options
 * @param {(row: any, query: string) => boolean} options.searchPredicate
 *   - returns true if `row` matches the current search `query`.
 * @param {string} options.defaultSortKey - initial sort field.
 * @param {(row: any) => any} options.getSortValue - value extractor for sorting.
 * @param {number} options.defaultRowsPerPage
 */
export function useTableControls(
  rows = [],
  {
    searchPredicate = () => true,
    defaultSortKey = null,
    getSortValue = (row) => row,
    defaultRowsPerPage = 10,
  } = {}
) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState(defaultSortKey);
  const [sortDir, setSortDir] = useState('desc');
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(defaultRowsPerPage);

  const setFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(0);
  };

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filtered = useMemo(() => {
    let result = rows;

    if (search.trim()) {
      const query = search.trim().toLowerCase();
      result = result.filter((row) => searchPredicate(row, query));
    }

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '' && value != null && value !== 'all') {
        result = result.filter((row) => row[key] === value);
      }
    });

    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, search, filters]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const aVal = getSortValue(a, sortKey);
      const bVal = getSortValue(b, sortKey);
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, sortKey, sortDir]);

  const paginated = useMemo(() => {
    const start = page * rowsPerPage;
    return sorted.slice(start, start + rowsPerPage);
  }, [sorted, page, rowsPerPage]);

  return {
    search,
    setSearch: (value) => {
      setSearch(value);
      setPage(0);
    },
    sortKey,
    sortDir,
    toggleSort,
    filters,
    setFilter,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage: (value) => {
      setRowsPerPage(value);
      setPage(0);
    },
    totalCount: sorted.length,
    rows: paginated,
  };
}
