import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import PlayCircleOutlineOutlinedIcon from '@mui/icons-material/PlayCircleOutlineOutlined';
import StatusBadge from '../ui/StatusBadge';
import LoadingSpinner from '../common/LoadingSpinner';
import PipelineStepStatus from './PipelineStepStatus';
import { COMPLAINT_STATUSES } from '../../utils/constants';
import { formatDate, getErrorMessage } from '../../utils/helpers';

export default function ComplaintOverviewCard({
  complaint,
  pipelineStepStatus,
  onUpdateStatus,
  onRunFullPipeline,
  onDeleteRequest,
  showSnackbar,
}) {
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isRunningPipeline, setIsRunningPipeline] = useState(false);

  const handleStatusChange = async (event) => {
    const nextStatus = event.target.value;
    setIsUpdatingStatus(true);
    try {
      await onUpdateStatus({ status: nextStatus });
      showSnackbar('Status updated.', 'success');
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Could not update status.'), 'error');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleRunPipeline = async () => {
    setIsRunningPipeline(true);
    try {
      await onRunFullPipeline();
      showSnackbar('Pipeline run complete — check step results below.', 'success');
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Pipeline run failed.'), 'error');
    } finally {
      setIsRunningPipeline(false);
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography variant="overline" color="text.secondary">
              Complaint #{complaint.id}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
              <StatusBadge status={complaint.status} />
              {complaint.category && <Chip label={complaint.category} size="small" variant="outlined" />}
            </Stack>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button
              variant="contained"
              size="small"
              startIcon={isRunningPipeline ? <LoadingSpinner size={16} /> : <PlayCircleOutlineOutlinedIcon />}
              disabled={isRunningPipeline}
              onClick={handleRunPipeline}
            >
              {isRunningPipeline ? 'Running pipeline…' : 'Run full AI pipeline'}
            </Button>
            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<DeleteOutlineOutlinedIcon />}
              onClick={onDeleteRequest}
            >
              Delete
            </Button>
          </Stack>
        </Stack>

        <Typography variant="body1" sx={{ whiteSpace: 'pre-line', mb: 2 }}>
          {complaint.complaint_text}
        </Typography>

        <Grid container spacing={2} sx={{ mb: 1 }}>
          <Grid item xs={12} sm={4}>
            <Typography variant="caption" color="text.secondary">
              Company
            </Typography>
            <Typography variant="body2">{complaint.company_name || '—'}</Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="caption" color="text.secondary">
              Product / Service
            </Typography>
            <Typography variant="body2">{complaint.product_or_service || '—'}</Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="caption" color="text.secondary">
              Incident date
            </Typography>
            <Typography variant="body2">
              {complaint.complaint_date ? formatDate(complaint.complaint_date, { timeStyle: undefined }) : '—'}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="caption" color="text.secondary">
              Submitted
            </Typography>
            <Typography variant="body2">{formatDate(complaint.created_at)}</Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="caption" color="text.secondary">
              Last updated
            </Typography>
            <Typography variant="body2">{formatDate(complaint.updated_at)}</Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              select
              size="small"
              label="Change status"
              value={complaint.status}
              onChange={handleStatusChange}
              disabled={isUpdatingStatus}
              fullWidth
            >
              {COMPLAINT_STATUSES.map((s) => (
                <MenuItem key={s.value} value={s.value}>
                  {s.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>

        <PipelineStepStatus stepStatus={pipelineStepStatus} />
      </CardContent>
    </Card>
  );
}
