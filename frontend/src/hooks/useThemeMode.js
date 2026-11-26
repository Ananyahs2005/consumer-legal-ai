import { useContext } from 'react';
import { ThemeModeContext } from '../context/ThemeModeContext';

/** Convenience hook for consuming ThemeModeContext with a guard against misuse. */
export function useThemeMode() {
  const context = useContext(ThemeModeContext);
  if (!context) {
    throw new Error('useThemeMode must be used within a <ThemeModeProvider>');
  }
  return context;
}
