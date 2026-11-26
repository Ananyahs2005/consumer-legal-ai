/**
 * Application-wide constants.
 * Keep environment-driven values here so components never read
 * import.meta.env directly.
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const ACCESS_TOKEN_KEY = 'clai_access_token';
export const REFRESH_TOKEN_KEY = 'clai_refresh_token';

export const APP_NAME = 'Consumer Legal AI';

export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
};

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  COMPLAINTS: '/complaints',
  COMPLAINT_DETAIL: '/complaints/:complaintId',
  HISTORY: '/history',
  PREDICTIONS: '/predictions',
  LETTERS: '/letters',
  AUTHORITY: '/authority',
  GRAPH: '/graph',
  ANALYTICS: '/analytics',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  ADMIN: '/admin',
};

/** Builds the concrete path to a single complaint's detail page. */
export function complaintDetailPath(complaintId) {
  return `/complaints/${complaintId}`;
}

/**
 * Complaint categories, mirrored exactly from the backend's
 * ALLOWED_CATEGORIES (app/agents/complaint_analysis_agent.py) so the
 * submission form only ever sends values the Complaint Analysis Agent
 * and graph taxonomy (app/graphrag/schema.py) actually recognize.
 */
export const COMPLAINT_CATEGORIES = [
  'Defective Product',
  'Refund Issue',
  'Replacement Issue',
  'Delivery Issue',
  'Service Deficiency',
  'Unfair Trade Practice',
  'Billing or Overcharging',
  'Other',
];

/**
 * Complaint status metadata, mirrored from the backend's
 * ComplaintStatus enum (app/models/complaint.py).
 */
export const COMPLAINT_STATUSES = [
  { value: 'submitted', label: 'Submitted', color: 'info' },
  { value: 'under_review', label: 'Under Review', color: 'warning' },
  { value: 'in_progress', label: 'In Progress', color: 'primary' },
  { value: 'resolved', label: 'Resolved', color: 'success' },
  { value: 'rejected', label: 'Rejected', color: 'error' },
  { value: 'closed', label: 'Closed', color: 'default' },
];

export function getStatusMeta(status) {
  return (
    COMPLAINT_STATUSES.find((s) => s.value === status) || {
      value: status,
      label: status || 'Unknown',
      color: 'default',
    }
  );
}
