import { Alert, AlertTitle, Button } from '@mui/material';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';

/**
 * Standard "something failed while loading" state. Used any time a
 * page's data fetch fails, paired with the error message from
 * getErrorMessage(error).
 */
export default function ErrorState({
  title = 'Couldn’t load this data',
  message,
  onRetry,
}) {
  return (
    <Alert
      severity="error"
      variant="outlined"
      sx={{ my: 2 }}
      action={
        onRetry && (
          <Button color="inherit" size="small" startIcon={<RefreshOutlinedIcon />} onClick={onRetry}>
            Retry
          </Button>
        )
      }
    >
      <AlertTitle>{title}</AlertTitle>
      {message}
    </Alert>
  );
}
