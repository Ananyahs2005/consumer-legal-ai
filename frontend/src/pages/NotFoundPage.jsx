import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ROUTES } from '../utils/constants';

export default function NotFoundPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        px: 3,
        gap: 1.5,
      }}
    >
      <Typography variant="h1" fontWeight={700} color="primary.main">
        404
      </Typography>
      <Typography variant="h6">Page not found</Typography>
      <Typography variant="body2" color="text.secondary" maxWidth={360}>
        The page you're looking for doesn't exist or may have been moved.
      </Typography>
      <Button component={RouterLink} to={ROUTES.HOME} variant="contained" sx={{ mt: 1 }}>
        Back to home
      </Button>
    </Box>
  );
}
