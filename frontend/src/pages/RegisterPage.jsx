import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import { useUI } from '../hooks/useUI';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { ROUTES } from '../utils/constants';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showSnackbar } = useUI();
  const navigate = useNavigate();

  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    const result = await register(form);

    setIsSubmitting(false);
    if (result.success) {
      showSnackbar('Account created — please sign in.', 'success');
      navigate(ROUTES.LOGIN, { replace: true });
    } else {
      setErrorMessage(result.message);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Create your account
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Get AI-assisted guidance for your consumer complaint.
      </Typography>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage}
        </Alert>
      )}

      <Stack spacing={2}>
        <TextField
          label="Full name"
          value={form.fullName}
          onChange={handleChange('fullName')}
          required
          fullWidth
          autoFocus
          autoComplete="name"
        />
        <TextField
          label="Email"
          type="email"
          value={form.email}
          onChange={handleChange('email')}
          required
          fullWidth
          autoComplete="email"
        />
        <TextField
          label="Password"
          type="password"
          value={form.password}
          onChange={handleChange('password')}
          required
          fullWidth
          autoComplete="new-password"
          helperText="Minimum 8 characters."
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={isSubmitting}
          startIcon={isSubmitting ? <LoadingSpinner size={18} /> : null}
        >
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </Stack>

      <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
        Already have an account?{' '}
        <Link component={RouterLink} to={ROUTES.LOGIN} underline="hover">
          Sign in
        </Link>
      </Typography>
    </Box>
  );
}
