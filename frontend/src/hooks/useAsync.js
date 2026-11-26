import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Generic fetch-state hook: runs `asyncFn`, tracks loading/error/data,
 * and exposes `refetch`. Used everywhere a page needs the standard
 * Loading Spinner / Empty State / Error State pattern without
 * duplicating that boilerplate per page.
 *
 * `asyncFn` should be stable across renders (wrap it in useCallback at
 * the call site, or pass a fresh function — deps controls when it
 * re-runs, same as useEffect).
 *
 * Set `immediate: false` to skip the automatic run-on-mount and only
 * fire via the returned `run`/`refetch` functions (e.g. for actions
 * triggered by a button rather than page load).
 */
export function useAsync(asyncFn, deps = [], { immediate = true } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(immediate);
  const isMounted = useRef(true);

  // Resetting isMounted.current = true on every effect run (not just
  // relying on useRef's initial value) matters because React 18's
  // <StrictMode> deliberately mounts every component twice in
  // development (setup -> cleanup -> setup again) to surface exactly
  // this kind of bug. Without the reset here, the cleanup from that
  // first simulated mount would permanently latch isMounted.current
  // to false, silently skipping every setData/setIsLoading(false)
  // call from then on - the fetch succeeds, but the UI never learns
  // about it and stays stuck on its loading state forever.
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const run = useCallback(
    async (...args) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await asyncFn(...args);
        if (isMounted.current) setData(result);
        return result;
      } catch (err) {
        if (isMounted.current) setError(err);
        throw err;
      } finally {
        if (isMounted.current) setIsLoading(false);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    deps
  );

  useEffect(() => {
    if (immediate) {
      run().catch(() => {
        // Error already captured in state; swallow here so an
        // unhandled-rejection warning doesn't show up in the console.
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, immediate]);

  return { data, setData, error, isLoading, run, refetch: run };
}
