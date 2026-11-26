import { useContext } from 'react';
import { UIContext } from '../context/UIContext';

/** Convenience hook for consuming UIContext with a guard against misuse. */
export function useUI() {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within a <UIProvider>');
  }
  return context;
}
