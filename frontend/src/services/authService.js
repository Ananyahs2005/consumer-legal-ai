import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';

/**
 * Registers a new user account.
 * @param {{ email: string, full_name: string, password: string }} payload
 */
async function register(payload) {
  const { data } = await axiosInstance.post(ENDPOINTS.AUTH.REGISTER, payload);
  return data;
}

/**
 * Logs a user in. The backend expects OAuth2 "password" grant form data
 * (application/x-www-form-urlencoded), not JSON, so `username` carries
 * the user's email.
 * @param {{ email: string, password: string }} credentials
 */
async function login({ email, password }) {
  const form = new URLSearchParams();
  form.append('username', email);
  form.append('password', password);

  const { data } = await axiosInstance.post(ENDPOINTS.AUTH.LOGIN, form, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  return data; // { access_token, refresh_token, token_type }
}

/** Exchanges a refresh token for a new access/refresh token pair. */
async function refresh(refreshToken) {
  const { data } = await axiosInstance.post(ENDPOINTS.AUTH.REFRESH, {
    refresh_token: refreshToken,
  });
  return data;
}

/** Revokes the given refresh token, ending that session server-side. */
async function logout(refreshToken) {
  const { data } = await axiosInstance.post(ENDPOINTS.AUTH.LOGOUT, {
    refresh_token: refreshToken,
  });
  return data;
}

/** Fetches the currently authenticated user's profile. */
async function getCurrentUser() {
  const { data } = await axiosInstance.get(ENDPOINTS.AUTH.ME);
  return data;
}

export const authService = {
  register,
  login,
  refresh,
  logout,
  getCurrentUser,
};
