import { createContext, useCallback, useMemo, useState } from 'react';

export const UIContext = createContext(null);

/**
 * Lightweight global UI state: sidebar (drawer) open/closed on mobile,
 * and the queue-free single-snackbar notification used app-wide.
 * Kept separate from AuthContext since it's unrelated to auth state.
 */
export function UIProvider({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  const toggleSidebar = useCallback(() => setIsSidebarOpen((prev) => !prev), []);
  const closeSidebar = useCallback(() => setIsSidebarOpen(false), []);

  const showSnackbar = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const closeSnackbar = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const value = useMemo(
    () => ({
      isSidebarOpen,
      toggleSidebar,
      closeSidebar,
      snackbar,
      showSnackbar,
      closeSnackbar,
    }),
    [isSidebarOpen, toggleSidebar, closeSidebar, snackbar, showSnackbar, closeSnackbar]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
