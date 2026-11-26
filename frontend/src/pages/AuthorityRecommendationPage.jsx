import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import LaunchOutlinedIcon from '@mui/icons-material/LaunchOutlined';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import { authorityService } from '../services/authorityService';
import { useAggregatedComplaintResource } from '../hooks/useAggregatedComplaintResource';
import PageLoader from '../components/common/PageLoader';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { formatDate, getErrorMessage } from '../utils/helpers';
import { complaintDetailPath } from '../utils/constants';

export default function AuthorityRecommendationPage() {
  const navigate = useNavigate();
  const fetchResource = useCallback((complaintId) => authorityService.listRecommendations(complaintId), []);
  const { rows, isLoading, error, refetch } = useAggregatedComplaintResource(fetchResource);

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Authority Recommendations
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Escalation authorities recommended for your complaints.
          </Typography>
        </Box>
        <Tooltip title="Refresh">
          <IconButton onClick={refetch}>
            <RefreshOutlinedIcon />
          </IconButton>
        </Tooltip>
      </Stack>

      <Alert severity="info" sx={{ mb: 3 }}>
        The current API returns the authority name, type, and AI-generated reasoning
        for each recommendation. Contact details, filing method, required documents,
        and estimated response time aren&apos;t part of the backend response yet, so
        they aren&apos;t shown here rather than being filled in with placeholder data.
      </Alert>

      {isLoading && <PageLoader fullScreen={false} label="Loading recommendations…" />}

      {!isLoading && error && (
        <ErrorState message={getErrorMessage(error, 'Could not load recommendations.')} onRetry={refetch} />
      )}

      {!isLoading && !error && rows.length === 0 && (
        <EmptyState
          title="No recommendations yet"
          description="Run authority recommendation from any complaint's detail page and it will show up here."
        />
      )}

      {!isLoading && !error && rows.length > 0 && (
        <Grid container spacing={2}>
          {rows.map((rec) => (
            <Grid item xs={12} sm={6} lg={4} key={rec.id}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                    <AccountBalanceOutlinedIcon color="primary" />
                    <Tooltip title="Open complaint">
                      <IconButton size="small" onClick={() => navigate(complaintDetailPath(rec.complaint.id))}>
                        <LaunchOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    {rec.authority_name}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mb: 1.5 }} flexWrap="wrap" useFlexGap>
                    {rec.authority_type && <Chip size="small" variant="outlined" label={rec.authority_type} />}
                    <Chip size="small" label={`Complaint #${rec.complaint.id}`} />
                  </Stack>
                  {rec.reason && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                      {rec.reason}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary">
                    Recommended {formatDate(rec.generated_at)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
