/**
 * Small, generic helper functions reused across the app.
 */

/**
 * Extracts a human-readable message from an Axios/FastAPI error.
 *
 * The backend returns errors in two different shapes:
 *  - App-level errors (400/403/404/409/502, from AppException subclasses):
 *    { success: false, error_code: "...", message: "..." }
 *  - Pydantic validation errors (422): { detail: [{ loc, msg, type }, ...] }
 * Both are handled here so every page can just call this once.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;

  if (typeof data?.message === 'string') return data.message;

  const detail = data?.detail;
  if (typeof detail === 'string') return detail;

  if (Array.isArray(detail)) {
    // FastAPI validation errors: [{ loc, msg, type }, ...]
    return detail.map((d) => d.msg).join(', ');
  }

  if (error?.code === 'ERR_NETWORK') {
    return 'Could not reach the server. Check that the backend is running.';
  }

  return error?.message || fallback;
}

/** Returns initials (e.g. "Jane Doe" -> "JD") for avatars. */
export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

/** Formats an ISO date string into a readable local date/time. */
export function formatDate(isoString, options) {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
      ...options,
    });
  } catch {
    return isoString;
  }
}
