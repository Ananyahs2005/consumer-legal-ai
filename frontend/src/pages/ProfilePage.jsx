import { Alert, Avatar, Box, Card, CardContent, Chip, Grid, Stack, Typography } from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import PageLoader from '../components/common/PageLoader';
import { getInitials, formatDate } from '../utils/helpers';

export default function ProfilePage() {
  const { user, isInitializing } = useAuth();

  if (isInitializing || !user) {
    return <PageLoader fullScreen={false} label="Loading profile…" />;
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Profile
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Your account details.
      </Typography>

      <Card variant="outlined" sx={{ maxWidth: 560 }}>
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
            <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main', fontSize: 20 }}>
              {getInitials(user.full_name) || '?'}
            </Avatar>
            <Box>
              <Typography variant="h6">{user.full_name}</Typography>
              <Chip
                size="small"
                label={user.role === 'admin' ? 'Administrator' : 'User'}
                color={user.role === 'admin' ? 'primary' : 'default'}
                sx={{ mt: 0.5 }}
              />
            </Box>
          </Stack>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="text.secondary">
                Email
              </Typography>
              <Typography variant="body1">{user.email}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="text.secondary">
                Account status
              </Typography>
              <Typography variant="body1">{user.is_active ? 'Active' : 'Inactive'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="text.secondary">
                Member since
              </Typography>
              <Typography variant="body1">{formatDate(user.created_at, { timeStyle: undefined })}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="text.secondary">
                User ID
              </Typography>
              <Typography variant="body1">#{user.id}</Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Alert severity="info" sx={{ mt: 2, maxWidth: 560 }}>
        Profile editing isn&apos;t available yet — the current backend doesn&apos;t
        expose an update-profile endpoint.
      </Alert>
    </Box>
  );
}
