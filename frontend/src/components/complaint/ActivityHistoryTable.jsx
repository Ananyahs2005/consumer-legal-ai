import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import LaunchOutlinedIcon from '@mui/icons-material/LaunchOutlined';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import SyncAltOutlinedIcon from '@mui/icons-material/SyncAltOutlined';
import { historyService } from '../../services/historyService';
import { useAggregatedComplaintResource } from '../../hooks/useAggregatedComplaintResource';
import { useTableControls } from '../../hooks/useTableControls';
import PageLoader from '../common/PageLoader';
import ErrorState from '../common/ErrorState';
import EmptyState from '../common/EmptyState';
import StatusBadge from '../ui/StatusBadge';
import { getErrorMessage, formatDate } from '../../utils/helpers';
import { complaintDetailPath } from '../../utils/constants';

/** A history entry with no previous_status is the one recorded at complaint creation. */
function eventLabel(entry) {
  return entry.previous_status ? 'Status Updated' : 'Complaint Submitted';
}

/**
 * Shows the authenticated user's actual complaint_history records —
 * every status-transition event across every complaint they own —
 * fetched via the existing per-complaint GET /complaints/{id}/history
 * endpoint (already correctly implemented and ownership-scoped; this
 * component just aggregates it across complaints, the same pattern
 * already used for Letters/Predictions/Authority Recommendations).
 */
export default function ActivityHistoryTable() {
  const navigate = useNavigate();
  const fetchResource = useCallback((complaintId) => historyService.listHistory(complaintId), []);
  const { rows, isLoading, error, refetch } = useAggregatedComplaintResource(fetchResource);

  const table = useTableControls(rows, {
    searchPredicate: (row, query) =>
      eventLabel(row).toLowerCase().includes(query) ||
      row.complaint?.category?.toLowerCase().includes(query) ||
      row.complaint?.company_name?.toLowerCase().includes(query) ||
      String(row.complaint?.id).includes(query),
    defaultSortKey: 'timestamp',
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
        sx={{ mb: 2 }}
      >
        <Typography variant="body2" color="text.secondary">
          Every status change recorded for your complaints, most recent first.
        </Typography>
        <Tooltip title="Refresh">
          <IconButton onClick={refetch}>
            <RefreshOutlinedIcon />
          </IconButton>
        </Tooltip>
      </Stack>

      {isLoading && <PageLoader fullScreen={false} label="Loading history…" />}

      {!isLoading && error && (
        <ErrorState message={getErrorMessage(error, 'Could not load your history.')} onRetry={refetch} />
      )}

      {!isLoading && !error && rows.length === 0 && (
        <EmptyState
          title="No history available"
          description="Once you submit a complaint or its status changes, that activity will show up here."
        />
      )}

      {!isLoading && !error && rows.length > 0 && (
        <Paper variant="outlined">
          <Box sx={{ p: 2 }}>
            <TextField
              size="small"
              placeholder="Search history…"
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              sx={{ width: { xs: '100%', sm: 320 } }}
            />
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Complaint</TableCell>
                  <TableCell>Event</TableCell>
                  <TableCell>Previous Status</TableCell>
                  <TableCell>New Status</TableCell>
                  <TableCell sortDirection={table.sortKey === 'timestamp' ? table.sortDir : false}>
                    <TableSortLabel
                      active={table.sortKey === 'timestamp'}
                      direction={table.sortKey === 'timestamp' ? table.sortDir : 'desc'}
                      onClick={() => table.toggleSort('timestamp')}
                    >
                      Timestamp
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {table.rows.map((entry) => (
                  <TableRow key={entry.id} hover>
                    <TableCell>
                      <Typography variant="body2">#{entry.complaint.id}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {entry.complaint.category || 'Uncategorized'}
                        {entry.complaint.company_name ? ` · ${entry.complaint.company_name}` : ''}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        {entry.previous_status ? (
                          <SyncAltOutlinedIcon fontSize="small" color="action" />
                        ) : (
                          <AddCircleOutlineOutlinedIcon fontSize="small" color="action" />
                        )}
                        <Typography variant="body2">{eventLabel(entry)}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      {entry.previous_status ? (
                        <StatusBadge status={entry.previous_status} />
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          —
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={entry.current_status} />
                    </TableCell>
                    <TableCell>{formatDate(entry.timestamp)}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="Open complaint">
                        <IconButton size="small" onClick={() => navigate(complaintDetailPath(entry.complaint.id))}>
                          <LaunchOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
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
