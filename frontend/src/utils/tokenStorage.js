import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from './constants';

/**
 * Thin wrapper around localStorage for JWT persistence.
 * Centralized so the storage mechanism can change later without
 * touching every call site.
 */
export const tokenStorage = {
  getAccessToken: () => localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN_KEY),

  setTokens: ({ access_token, refresh_token }) => {
    if (access_token) localStorage.setItem(ACCESS_TOKEN_KEY, access_token);
    if (refresh_token) localStorage.setItem(REFRESH_TOKEN_KEY, refresh_token);
  },

  clearTokens: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },

  hasTokens: () => Boolean(localStorage.getItem(ACCESS_TOKEN_KEY)),
};
