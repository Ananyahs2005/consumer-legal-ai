import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { tokenStorage } from '../utils/tokenStorage';
import { getErrorMessage } from '../utils/helpers';

export const AuthContext = createContext(null);

/**
 * Provides authentication state (current user, loading/error flags) and
 * actions (login, register, logout) to the whole app. Also restores the
 * session on page load if a valid token pair is already in storage, and
 * listens for the "auth:session-expired" event fired by the axios
 * interceptor when a refresh attempt fails.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState(null);

  const loadCurrentUser = useCallback(async () => {
    if (!tokenStorage.hasTokens()) {
      setUser(null);
      setIsInitializing(false);
      return;
    }
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    } catch {
      tokenStorage.clearTokens();
      setUser(null);
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  useEffect(() => {
    const handleSessionExpired = () => {
      tokenStorage.clearTokens();
      setUser(null);
    };
    window.addEventListener('auth:session-expired', handleSessionExpired);
    return () => window.removeEventListener('auth:session-expired', handleSessionExpired);
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setError(null);
    try {
      const tokens = await authService.login({ email, password });
      tokenStorage.setTokens(tokens);
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      return { success: true };
    } catch (err) {
      const message = getErrorMessage(err, 'Invalid email or password.');
      setError(message);
      return { success: false, message };
    }
  }, []);

  const register = useCallback(async ({ email, fullName, password }) => {
    setError(null);
    try {
      await authService.register({ email, full_name: fullName, password });
      return { success: true };
    } catch (err) {
      const message = getErrorMessage(err, 'Could not create account.');
      setError(message);
      return { success: false, message };
    }
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
    } catch {
      // Ignore network/API errors on logout — clear the local session regardless.
    } finally {
      tokenStorage.clearTokens();
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      error,
      login,
      register,
      logout,
    }),
    [user, isInitializing, error, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
