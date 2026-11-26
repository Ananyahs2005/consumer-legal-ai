import { Alert, Snackbar } from '@mui/material';
import { useUI } from '../../hooks/useUI';

/**
 * Renders the single app-wide snackbar backed by UIContext.
 * Trigger it from anywhere with `const { showSnackbar } = useUI()`.
 * Mount once near the root (see App.jsx).
 */
export default function SnackbarProvider() {
  const { snackbar, closeSnackbar } = useUI();

  return (
    <Snackbar
      open={snackbar.open}
      autoHideDuration={4000}
      onClose={closeSnackbar}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert onClose={closeSnackbar} severity={snackbar.severity} variant="filled" sx={{ width: '100%' }}>
        {snackbar.message}
      </Alert>
    </Snackbar>
  );
}
