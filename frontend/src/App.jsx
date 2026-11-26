import { useMemo } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './context/AuthContext';
import { UIProvider } from './context/UIContext';
import { ThemeModeProvider } from './context/ThemeModeContext';
import { useThemeMode } from './hooks/useThemeMode';
import ErrorBoundary from './components/common/ErrorBoundary';
import SnackbarProvider from './components/common/SnackbarProvider';
import AppRoutes from './routes/AppRoutes';
import { getTheme } from './theme/theme';

/** Builds the MUI theme for the current mode from ThemeModeContext. */
function ThemedApp() {
  const { mode } = useThemeMode();
  const theme = useMemo(() => getTheme(mode), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        <BrowserRouter>
          <UIProvider>
            <AuthProvider>
              <AppRoutes />
              <SnackbarProvider />
            </AuthProvider>
          </UIProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <ThemeModeProvider>
      <ThemedApp />
    </ThemeModeProvider>
  );
}
