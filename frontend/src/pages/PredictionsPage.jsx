import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Chip,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import LaunchOutlinedIcon from '@mui/icons-material/LaunchOutlined';
import { predictionService } from '../services/predictionService';
import { useAggregatedComplaintResource } from '../hooks/useAggregatedComplaintResource';
import { useTableControls } from '../hooks/useTableControls';
import PageLoader from '../components/common/PageLoader';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { formatDate, getErrorMessage } from '../utils/helpers';
import { complaintDetailPath } from '../utils/constants';

function confidenceMeta(score) {
  if (score == null) return { label: 'Unknown', color: 'default' };
  if (score >= 0.7) return { label: 'High confidence', color: 'success' };
  if (score >= 0.4) return { label: 'Medium confidence', color: 'warning' };
  return { label: 'Low confidence', color: 'error' };
}

function Probability({ label, value }) {
  if (value == null) return null;
  return (
    <Box sx={{ minWidth: 90 }}>
      <Typography variant="caption" color="text.secondary">
        {label} {Math.round(value * 100)}%
      </Typography>
      <LinearProgress variant="determinate" value={value * 100} sx={{ height: 4, borderRadius: 2 }} />
    </Box>
  );
}

export default function PredictionsPage() {
  const navigate = useNavigate();
  const fetchResource = useCallback((complaintId) => predictionService.listPredictions(complaintId), []);
  const { rows, isLoading, error, refetch } = useAggregatedComplaintResource(fetchResource);

  const table = useTableControls(rows, {
    searchPredicate: (row, query) =>
      row.complaint?.company_name?.toLowerCase().includes(query) ||
      row.complaint?.category?.toLowerCase().includes(query) ||
      String(row.complaint?.id).includes(query),
    defaultSortKey: 'predicted_at',
    getSortValue: (row, key) => row[key],
    defaultRowsPerPage: 10,
  });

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
            Outcome Predictions
          </Typography>
          <Typography variant="body1" color="text.secondary">
            AI-predicted refund/replacement/compensation likelihood for each complaint.
          </Typography>
        </Box>
        <Tooltip title="Refresh">
          <IconButton onClick={refetch}>
            <RefreshOutlinedIcon />
          </IconButton>
        </Tooltip>
      </Stack>

      {isLoading && <PageLoader fullScreen={false} label="Loading predictions…" />}

      {!isLoading && error && (
        <ErrorState message={getErrorMessage(error, 'Could not load predictions.')} onRetry={refetch} />
      )}

      {!isLoading && !error && rows.length === 0 && (
        <EmptyState
          title="No predictions yet"
          description="Run outcome prediction from any complaint's detail page and it will show up here."
        />
      )}

      {!isLoading && !error && rows.length > 0 && (
        <Paper variant="outlined">
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Complaint</TableCell>
                  <TableCell>Probabilities</TableCell>
                  <TableCell>Confidence</TableCell>
                  <TableCell>Predicted</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {table.rows.map((prediction) => {
                  const confidence = confidenceMeta(prediction.confidence_score);
                  return (
                    <TableRow key={prediction.id} hover>
                      <TableCell>
                        <Typography variant="body2">#{prediction.complaint.id}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {prediction.complaint.category || 'Uncategorized'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={2}>
                          <Probability label="Refund" value={prediction.refund_probability} />
                          <Probability label="Replacement" value={prediction.replacement_probability} />
                          <Probability label="Compensation" value={prediction.compensation_probability} />
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip size="small" label={confidence.label} color={confidence.color} />
                      </TableCell>
                      <TableCell>{formatDate(prediction.predicted_at)}</TableCell>
                      <TableCell align="right">
                        <Tooltip title="Open complaint">
                          <IconButton
                            size="small"
                            onClick={() => navigate(complaintDetailPath(prediction.complaint.id))}
                          >
                            <LaunchOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={table.totalCount}
            page={table.page}
            onPageChange={(_, newPage) => table.setPage(newPage)}
            rowsPerPage={table.rowsPerPage}
            onRowsPerPageChange={(e) => table.setRowsPerPage(parseInt(e.target.value, 10))}
            rowsPerPageOptions={[5, 10, 25, 50]}
          />
        </Paper>
      )}
    </Box>
  );
}
