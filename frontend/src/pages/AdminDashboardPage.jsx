import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import { complaintService } from '../services/complaintService';
import { useAsync } from '../hooks/useAsync';
import { useComplaintStats } from '../hooks/useComplaintStats';
import PageLoader from '../components/common/PageLoader';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import StatCard from '../components/ui/StatCard';
import StatusBadge from '../components/ui/StatusBadge';
import { getErrorMessage, formatDate } from '../utils/helpers';
import { complaintDetailPath } from '../utils/constants';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  // GET /complaints returns every complaint in the system for admins
  // (see complaint_service.list_complaints), so this is a genuine
  // system-wide view, not scoped to the admin's own complaints.
  const { data: complaints, isLoading, error, refetch } = useAsync(complaintService.listComplaints, []);
  const stats = useComplaintStats(complaints);

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Admin Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        System-wide complaint overview across all users.
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        The current API has no user-management or admin-statistics endpoint, so
        total-user counts aren&apos;t shown here. Everything below is computed from
        the real, system-wide complaint list.
      </Alert>

      {isLoading && <PageLoader fullScreen={false} label="Loading system overview…" />}

      {!isLoading && error && (
        <ErrorState message={getErrorMessage(error, 'Could not load system data.')} onRetry={refetch} />
      )}

      {!isLoading && !error && stats.total === 0 && (
        <EmptyState title="No complaints in the system yet" />
      )}

      {!isLoading && !error && stats.total > 0 && (
        <Stack spacing={3}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard icon={DescriptionOutlinedIcon} label="Total Complaints" value={stats.total} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                icon={PendingActionsOutlinedIcon}
                label="Under Review"
                value={stats.byStatus.under_review || 0}
                color="warning"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                icon={CheckCircleOutlineOutlinedIcon}
                label="Resolved"
                value={stats.byStatus.resolved || 0}
                color="success"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                icon={CategoryOutlinedIcon}
                label="Categories"
                value={Object.keys(stats.byCategory).length}
                color="secondary"
              />
            </Grid>
          </Grid>

          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Activity
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Submitted</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {stats.recent.map((c) => (
                    <TableRow key={c.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(complaintDetailPath(c.id))}>
                      <TableCell>#{c.id}</TableCell>
                      <TableCell>{c.category || 'Uncategorized'}</TableCell>
                      <TableCell>
                        <StatusBadge status={c.status} />
                      </TableCell>
                      <TableCell>{formatDate(c.created_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Stack>
      )}
    </Box>
  );
}
