import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useThemeMode } from '../hooks/useThemeMode';
import { useAuth } from '../hooks/useAuth';
import { useUI } from '../hooks/useUI';
import { ROUTES } from '../utils/constants';

const NOTIFICATION_PREFS_KEY = 'clai_notification_prefs';

function loadNotificationPrefs() {
  try {
    const stored = JSON.parse(localStorage.getItem(NOTIFICATION_PREFS_KEY));
    return {
      statusUpdates: stored?.statusUpdates ?? true,
      predictionReady: stored?.predictionReady ?? true,
      letterGenerated: stored?.letterGenerated ?? true,
    };
  } catch {
    return { statusUpdates: true, predictionReady: true, letterGenerated: true };
  }
}

export default function SettingsPage() {
  const { mode, toggleMode } = useThemeMode();
  const { logout } = useAuth();
  const { showSnackbar } = useUI();
  const navigate = useNavigate();

  const [notificationPrefs, setNotificationPrefs] = useState(loadNotificationPrefs);
  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' });

  const handleNotificationToggle = (key) => (event) => {
    const next = { ...notificationPrefs, [key]: event.target.checked };
    setNotificationPrefs(next);
    localStorage.setItem(NOTIFICATION_PREFS_KEY, JSON.stringify(next));
  };

  const handlePasswordSubmit = (event) => {
    event.preventDefault();
    showSnackbar(
      "Changing your password isn't available yet — the backend doesn't expose that endpoint.",
      'info'
    );
  };

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Settings
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Manage your preferences and account security.
      </Typography>

      <Stack spacing={3} sx={{ maxWidth: 560 }}>
        <Card variant="outlined">
          <CardContent>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <DarkModeOutlinedIcon color="primary" fontSize="small" />
              <Typography variant="h6">Theme</Typography>
            </Stack>
            <FormControlLabel
              control={<Switch checked={mode === 'dark'} onChange={toggleMode} />}
              label={mode === 'dark' ? 'Dark mode' : 'Light mode'}
            />
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <NotificationsOutlinedIcon color="primary" fontSize="small" />
              <Typography variant="h6">Notifications</Typography>
            </Stack>
            <Alert severity="info" sx={{ mb: 2 }}>
              These preferences are saved on this device only — the backend doesn&apos;t
              have a notifications API yet.
            </Alert>
            <Stack spacing={0.5}>
              <FormControlLabel
                control={
                  <Switch
                    checked={notificationPrefs.statusUpdates}
                    onChange={handleNotificationToggle('statusUpdates')}
                  />
                }
                label="Complaint status updates"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={notificationPrefs.predictionReady}
                    onChange={handleNotificationToggle('predictionReady')}
                  />
                }
                label="Outcome prediction ready"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={notificationPrefs.letterGenerated}
                    onChange={handleNotificationToggle('letterGenerated')}
                  />
                }
                label="Letter generated"
              />
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <LockOutlinedIcon color="primary" fontSize="small" />
              <Typography variant="h6">Change Password</Typography>
            </Stack>
            <Alert severity="info" sx={{ mb: 2 }}>
              Not available yet — the backend doesn&apos;t expose a change-password
              endpoint.
            </Alert>
            <Box component="form" onSubmit={handlePasswordSubmit}>
              <Stack spacing={2}>
                <TextField
                  label="Current password"
                  type="password"
                  size="small"
                  value={passwordForm.current}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, current: e.target.value }))}
                />
                <TextField
                  label="New password"
                  type="password"
                  size="small"
                  value={passwordForm.next}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, next: e.target.value }))}
                />
                <TextField
                  label="Confirm new password"
                  type="password"
                  size="small"
                  value={passwordForm.confirm}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, confirm: e.target.value }))}
                />
                <Button type="submit" variant="outlined" sx={{ alignSelf: 'flex-start' }}>
                  Update password
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>

        <Divider />

        <Button
          variant="outlined"
          color="error"
          startIcon={<LogoutOutlinedIcon />}
          onClick={handleLogout}
          sx={{ alignSelf: 'flex-start' }}
        >
          Logout
        </Button>
      </Stack>
    </Box>
  );
}
