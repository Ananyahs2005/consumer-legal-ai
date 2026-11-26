import { CircularProgress } from '@mui/material';

/**
 * Small inline spinner for use inside buttons, table cells, or
 * anywhere a full PageLoader would be too heavy.
 */
export default function LoadingSpinner({ size = 20, color = 'inherit' }) {
  return <CircularProgress size={size} color={color} thickness={5} />;
}
