import { Box, Container, Paper, Stack, Typography } from '@mui/material';
import GavelOutlinedIcon from '@mui/icons-material/GavelOutlined';
import { Outlet } from 'react-router-dom';
import { APP_NAME } from '../../utils/constants';

/**
 * Centered, card-based layout for unauthenticated pages (login,
 * register). Renders the matched child route via <Outlet />.
 */
export default function AuthLayout() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'primary.main',
        backgroundImage: (theme) =>
          `linear-gradient(160deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
        px: 2,
      }}
    >
      <Container maxWidth="xs">
        <Stack spacing={1} alignItems="center" sx={{ mb: 3, color: 'primary.contrastText' }}>
          <GavelOutlinedIcon sx={{ fontSize: 36 }} />
          <Typography variant="h5" fontWeight={700}>
            {APP_NAME}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.85 }}>
            AI-assisted consumer grievance resolution
          </Typography>
        </Stack>
        <Paper elevation={0} sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3 }}>
          <Outlet />
        </Paper>
      </Container>
    </Box>
  );
}
