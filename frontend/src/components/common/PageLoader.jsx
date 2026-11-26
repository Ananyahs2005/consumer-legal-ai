import { Box, CircularProgress, Typography } from '@mui/material';

/**
 * Full-viewport (or full-container) loading indicator.
 * Use while a page's initial data is being fetched.
 */
export default function PageLoader({ label = 'Loading…', fullScreen = true }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        width: '100%',
        height: fullScreen ? '100vh' : '100%',
        minHeight: fullScreen ? 'auto' : 240,
      }}
    >
      <CircularProgress size={36} />
      {label && (
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      )}
    </Box>
  );
}
