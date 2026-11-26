import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Chip,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import { complaintService } from '../services/complaintService';
import { useAsync } from '../hooks/useAsync';
import { useTableControls } from '../hooks/useTableControls';
import { useUI } from '../hooks/useUI';
import PageLoader from '../components/common/PageLoader';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import StatusBadge from '../components/ui/StatusBadge';
import ActivityHistoryTable from '../components/complaint/ActivityHistoryTable';
import { getErrorMessage, formatDate } from '../utils/helpers';
import { COMPLAINT_STATUSES, complaintDetailPath, ROUTES } from '../utils/constants';

const columns = [
  { key: 'id', label: 'ID', sortable: true },
  { key: 'complaint_text', label: 'Complaint', sortable: false },
  { key: 'category', label: 'Category', sortable: true },
  { key: 'company_name', label: 'Company', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'created_at', label: 'Submitted', sortable: true },
];

export default function ComplaintHistoryPage() {
  const navigate = useNavigate();
  const { showSnackbar } = useUI();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [tab, setTab] = useState('complaints');

  const { data: complaints, isLoading, error, refetch } = useAsync(
    complaintService.listComplaints,
    []
  );

  const table = useTableControls(complaints || [], {
    searchPredicate: (row, query) =>
      row.complaint_text?.toLowerCase().includes(query) ||
      row.company_name?.toLowerCase().includes(query) ||
      row.category?.toLowerCase().includes(query) ||
      String(row.id).includes(query),
    defaultSortKey: 'created_at',
    getSortValue: (row, key) => row[key],
    defaultRowsPerPage: 10,
  });

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await complaintService.deleteComplaint(deleteTarget.id);
      showSnackbar('Complaint deleted.', 'success');
      setDeleteTarget(null);
      refetch();
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Could not delete this complaint.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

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
            Complaint History
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Every complaint you&apos;ve submitted, with its current status.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh">
            <IconButton onClick={refetch}>
              <RefreshOutlinedIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<AddOutlinedIcon />}
            onClick={() => navigate(ROUTES.COMPLAINTS)}
          >
            New complaint
          </Button>
        </Stack>
      </Stack>

      <Tabs
        value={tab}
        onChange={(_, value) => setTab(value)}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab value="complaints" label="Complaints" />
        <Tab value="activity" label="Activity History" />
      </Tabs>

      {tab === 'complaints' && (
        <>
          {isLoading && <PageLoader fullScreen={false} label="Loading complaints…" />}

          {!isLoading && error && (
            <ErrorState message={getErrorMessage(error, 'Could not load your complaints.')} onRetry={refetch} />
          )}

          {!isLoading && !error && (!complaints || complaints.length === 0) && (
            <EmptyState
              title="No complaints yet"
              description="Once you submit a complaint, it will show up here."
              action={
                <Button variant="contained" onClick={() => navigate(ROUTES.COMPLAINTS)}>
                  Submit your first complaint
                </Button>
              }
            />
          )}

          {!isLoading && !error && complaints && complaints.length > 0 && (
        <Paper variant="outlined">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ p: 2 }}
            alignItems={{ xs: 'stretch', sm: 'center' }}
          >
            <TextField
              size="small"
              placeholder="Search complaints…"
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              sx={{ flexGrow: 1, maxWidth: { sm: 320 } }}
            />
            <TextField
              select
              size="small"
              label="Status"
              value={table.filters.status ?? 'all'}
              onChange={(e) => table.setFilter('status', e.target.value)}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="all">All statuses</MenuItem>
              {COMPLAINT_STATUSES.map((s) => (
                <MenuItem key={s.value} value={s.value}>
                  {s.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {columns.map((col) => (
                    <TableCell key={col.key}>
                      {col.sortable ? (
                        <TableSortLabel
                          active={table.sortKey === col.key}
                          direction={table.sortKey === col.key ? table.sortDir : 'asc'}
                          onClick={() => table.toggleSort(col.key)}
                        >
                          {col.label}
                        </TableSortLabel>
                      ) : (
                        col.label
                      )}
                    </TableCell>
                  ))}
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {table.rows.map((complaint) => (
                  <TableRow key={complaint.id} hover>
                    <TableCell>#{complaint.id}</TableCell>
                    <TableCell sx={{ maxWidth: 320 }}>
                      <Typography variant="body2" noWrap title={complaint.complaint_text}>
                        {complaint.complaint_text}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {complaint.category ? (
                        <Chip label={complaint.category} size="small" variant="outlined" />
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell>{complaint.company_name || '—'}</TableCell>
                    <TableCell>
                      <StatusBadge status={complaint.status} />
                    </TableCell>
                    <TableCell>{formatDate(complaint.created_at, { timeStyle: undefined })}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="View details">
                        <IconButton
                          size="small"
                          onClick={() => navigate(complaintDetailPath(complaint.id))}
                        >
                          <VisibilityOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => setDeleteTarget(complaint)}>
                          <DeleteOutlineOutlinedIcon fontSize="small" />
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
        </>
      )}

      {tab === 'activity' && <ActivityHistoryTable />}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this complaint?"
        description={`Complaint #${deleteTarget?.id} and everything linked to it (evidence, letters, predictions, recommendations) will be permanently deleted.`}
        confirmLabel="Delete"
        confirmColor="error"
        loading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
}
