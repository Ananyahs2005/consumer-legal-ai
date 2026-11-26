import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import LaunchOutlinedIcon from '@mui/icons-material/LaunchOutlined';
import { letterService } from '../services/letterService';
import { useAggregatedComplaintResource } from '../hooks/useAggregatedComplaintResource';
import { useTableControls } from '../hooks/useTableControls';
import PageLoader from '../components/common/PageLoader';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { downloadLetterAsDocx, downloadLetterAsPdf } from '../utils/letterExport';
import { formatDate, getErrorMessage } from '../utils/helpers';
import { complaintDetailPath } from '../utils/constants';

export default function GeneratedLettersPage() {
  const navigate = useNavigate();
  const fetchResource = useCallback((complaintId) => letterService.listLetters(complaintId), []);
  const { rows, isLoading, error, refetch } = useAggregatedComplaintResource(fetchResource);
  const [previewLetter, setPreviewLetter] = useState(null);

  const table = useTableControls(rows, {
    searchPredicate: (row, query) =>
      row.subject?.toLowerCase().includes(query) ||
      row.complaint?.company_name?.toLowerCase().includes(query) ||
      row.complaint?.category?.toLowerCase().includes(query),
    defaultSortKey: 'generated_at',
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
            Generated Letters
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Every complaint letter drafted by the AI, across all your complaints.
          </Typography>
        </Box>
        <Tooltip title="Refresh">
          <IconButton onClick={refetch}>
            <RefreshOutlinedIcon />
          </IconButton>
        </Tooltip>
      </Stack>

      {isLoading && <PageLoader fullScreen={false} label="Loading letters…" />}

      {!isLoading && error && (
        <ErrorState message={getErrorMessage(error, 'Could not load letters.')} onRetry={refetch} />
      )}

      {!isLoading && !error && rows.length === 0 && (
        <EmptyState
          title="No letters yet"
          description="Generate a letter from any complaint's detail page and it will show up here."
        />
      )}

      {!isLoading && !error && rows.length > 0 && (
        <Paper variant="outlined">
          <Box sx={{ p: 2 }}>
            <TextField
              size="small"
              placeholder="Search by subject, company, or category…"
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              sx={{ width: { xs: '100%', sm: 320 } }}
            />
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Subject</TableCell>
                  <TableCell>Complaint</TableCell>
                  <TableCell>Company</TableCell>
                  <TableCell>Generated</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {table.rows.map((letter) => (
                  <TableRow key={letter.id} hover>
                    <TableCell sx={{ maxWidth: 280 }}>
                      <Typography variant="body2" noWrap title={letter.subject}>
                        {letter.subject}
                      </Typography>
                    </TableCell>
                    <TableCell>#{letter.complaint.id}</TableCell>
                    <TableCell>{letter.complaint.company_name || '—'}</TableCell>
                    <TableCell>{formatDate(letter.generated_at)}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="Preview">
                        <IconButton size="small" onClick={() => setPreviewLetter(letter)}>
                          <VisibilityOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Download PDF">
                        <IconButton size="small" onClick={() => downloadLetterAsPdf(letter)}>
                          <PictureAsPdfOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Download DOCX">
                        <IconButton size="small" onClick={() => downloadLetterAsDocx(letter)}>
                          <DescriptionOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Open complaint">
                        <IconButton size="small" onClick={() => navigate(complaintDetailPath(letter.complaint.id))}>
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

      <Dialog open={Boolean(previewLetter)} onClose={() => setPreviewLetter(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{previewLetter?.subject}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
            {previewLetter?.letter_content}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => downloadLetterAsPdf(previewLetter)} startIcon={<PictureAsPdfOutlinedIcon />}>
            PDF
          </Button>
          <Button onClick={() => downloadLetterAsDocx(previewLetter)} startIcon={<DescriptionOutlinedIcon />}>
            DOCX
          </Button>
          <Button onClick={() => setPreviewLetter(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
