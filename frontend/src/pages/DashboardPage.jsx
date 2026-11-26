import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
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
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import { useAuth } from '../hooks/useAuth';
import { useAnalyticsBundle } from '../hooks/useAnalyticsBundle';
import PageLoader from '../components/common/PageLoader';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import StatCard from '../components/ui/StatCard';
import StatusBadge from '../components/ui/StatusBadge';
import ChartCard from '../components/charts/ChartCard';
import DoughnutChartWidget from '../components/charts/DoughnutChartWidget';
import BarChartWidget from '../components/charts/BarChartWidget';
import AreaChartWidget from '../components/charts/AreaChartWidget';
import { getStatusMeta } from '../utils/constants';
import {
  confidenceDistribution,
  groupByDay,
  groupByField,
  groupByMonth,
  average,
  topNWithOther,
} from '../utils/analyticsUtils';
import { getErrorMessage, formatDate } from '../utils/helpers';
import { ROUTES, complaintDetailPath } from '../utils/constants';

const quickActions = [
  { label: 'Submit Complaint', description: 'File a new grievance', icon: AddCircleOutlineOutlinedIcon, path: ROUTES.COMPLAINTS },
  { label: 'History', description: 'Browse past complaints', icon: HistoryOutlinedIcon, path: ROUTES.HISTORY },
  { label: 'Predictions', description: 'See predicted outcomes', icon: InsightsOutlinedIcon, path: ROUTES.PREDICTIONS },
  { label: 'Letters', description: 'View generated letters', icon: ArticleOutlinedIcon, path: ROUTES.LETTERS },
  { label: 'Authorities', description: 'Escalation recommendations', icon: AccountBalanceOutlinedIcon, path: ROUTES.AUTHORITY },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { complaints, predictions, letters, authorityRecommendations, isLoading, error, refetch } =
    useAnalyticsBundle();

  const byCategory = useMemo(() => topNWithOther(groupByField(complaints || [], 'category'), 6), [complaints]);
  const byStatus = useMemo(() => groupByField(complaints || [], 'status', 'unknown'), [complaints]);
  const monthlyComplaints = useMemo(() => groupByMonth(complaints || [], 'created_at', 6), [complaints]);
  const dailyComplaints = useMemo(() => groupByDay(complaints || [], 'created_at', 30), [complaints]);
  const monthlyLetters = useMemo(() => groupByMonth(letters, 'generated_at', 6), [letters]);
  const byAuthority = useMemo(
    () => topNWithOther(groupByField(authorityRecommendations, 'authority_name'), 6),
    [authorityRecommendations]
  );
  const confidenceBands = useMemo(() => confidenceDistribution(predictions), [predictions]);
  const avgConfidence = useMemo(() => average(predictions, 'confidence_score'), [predictions]);

  const recentComplaints = useMemo(
    () => [...(complaints || [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5),
    [complaints]
  );
  const recentPredictions = useMemo(
    () => [...predictions].sort((a, b) => new Date(b.predicted_at) - new Date(a.predicted_at)).slice(0, 5),
    [predictions]
  );

  const total = complaints?.length || 0;

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Welcome{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Here&apos;s what&apos;s happening across your complaints.
      </Typography>

      {isLoading && <PageLoader fullScreen={false} label="Loading your dashboard…" />}

      {!isLoading && error && (
        <ErrorState message={getErrorMessage(error, 'Could not load dashboard data.')} onRetry={refetch} />
      )}

      {!isLoading && !error && (
        <Stack spacing={4}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard icon={DescriptionOutlinedIcon} label="Total Complaints" value={total} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard icon={InsightsOutlinedIcon} label="Predictions" value={predictions.length} color="secondary" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard icon={ArticleOutlinedIcon} label="Generated Letters" value={letters.length} color="success" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                icon={AccountBalanceOutlinedIcon}
                label="Authority Recommendations"
                value={authorityRecommendations.length}
                color="warning"
              />
            </Grid>
          </Grid>

          <Box>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Grid container spacing={2}>
              {quickActions.map(({ label, description, icon: Icon, path }) => (
                <Grid item xs={12} sm={6} md={4} lg key={label}>
                  <Card variant="outlined" sx={{ cursor: 'pointer', height: '100%' }} onClick={() => navigate(path)}>
                    <CardContent>
                      <Icon color="primary" sx={{ fontSize: 26, mb: 1 }} />
                      <Typography variant="subtitle1" fontWeight={600}>
                        {label}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>

          {total === 0 ? (
            <EmptyState
              title="No complaints yet"
              description="Submit your first complaint to start seeing charts and activity here."
            />
          ) : (
            <>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <ChartCard title="Complaints by Category" height={260}>
                    <DoughnutChartWidget labels={Object.keys(byCategory)} values={Object.values(byCategory)} />
                  </ChartCard>
                </Grid>
                <Grid item xs={12} md={4}>
                  <ChartCard title="Complaints by Status" height={260}>
                    <BarChartWidget
                      labels={Object.keys(byStatus).map((s) => getStatusMeta(s).label)}
                      values={Object.values(byStatus)}
                      label="Complaints"
                    />
                  </ChartCard>
                </Grid>
                <Grid item xs={12} md={4}>
                  <ChartCard
                    title="Prediction Confidence"
                    isEmpty={predictions.length === 0}
                    height={260}
                  >
                    <DoughnutChartWidget labels={Object.keys(confidenceBands)} values={Object.values(confidenceBands)} />
                  </ChartCard>
                </Grid>

                <Grid item xs={12} md={6}>
                  <ChartCard title="Complaints per Month" subtitle="Last 6 months" height={260}>
                    <BarChartWidget labels={monthlyComplaints.labels} values={monthlyComplaints.values} label="Complaints" />
                  </ChartCard>
                </Grid>
                <Grid item xs={12} md={6}>
                  <ChartCard title="Complaint Activity Trend" subtitle="Last 30 days" height={260}>
                    <AreaChartWidget labels={dailyComplaints.labels} values={dailyComplaints.values} label="Complaints" />
                  </ChartCard>
                </Grid>

                <Grid item xs={12} md={6}>
                  <ChartCard
                    title="Authority Recommendation Distribution"
                    isEmpty={authorityRecommendations.length === 0}
                    height={260}
                  >
                    <BarChartWidget
                      labels={Object.keys(byAuthority)}
                      values={Object.values(byAuthority)}
                      label="Recommendations"
                    />
                  </ChartCard>
                </Grid>
                <Grid item xs={12} md={6}>
                  <ChartCard
                    title="Generated Letters"
                    subtitle="Last 6 months"
                    isEmpty={letters.length === 0}
                    height={260}
                  >
                    <BarChartWidget labels={monthlyLetters.labels} values={monthlyLetters.values} label="Letters" />
                  </ChartCard>
                </Grid>
              </Grid>

              {avgConfidence != null && (
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Average outcome-prediction confidence across {predictions.length} prediction
                      {predictions.length === 1 ? '' : 's'}:{' '}
                      <strong>{Math.round(avgConfidence * 100)}%</strong>
                    </Typography>
                  </CardContent>
                </Card>
              )}

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Recent Complaints
                      </Typography>
                      {recentComplaints.length === 0 ? (
                        <EmptyState title="No complaints yet" />
                      ) : (
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell>ID</TableCell>
                              <TableCell>Category</TableCell>
                              <TableCell>Status</TableCell>
                              <TableCell>Date</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {recentComplaints.map((c) => (
                              <TableRow
                                key={c.id}
                                hover
                                sx={{ cursor: 'pointer' }}
                                onClick={() => navigate(complaintDetailPath(c.id))}
                              >
                                <TableCell>#{c.id}</TableCell>
                                <TableCell>{c.category || 'Uncategorized'}</TableCell>
                                <TableCell>
                                  <StatusBadge status={c.status} />
                                </TableCell>
                                <TableCell>{formatDate(c.created_at, { timeStyle: undefined })}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Recent Predictions
                      </Typography>
                      {recentPredictions.length === 0 ? (
                        <EmptyState title="No predictions yet" />
                      ) : (
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell>Complaint</TableCell>
                              <TableCell>Confidence</TableCell>
                              <TableCell>Date</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {recentPredictions.map((p) => (
                              <TableRow
                                key={p.id}
                                hover
                                sx={{ cursor: 'pointer' }}
                                onClick={() => navigate(complaintDetailPath(p.complaint.id))}
                              >
                                <TableCell>#{p.complaint.id}</TableCell>
                                <TableCell>
                                  {p.confidence_score != null ? `${Math.round(p.confidence_score * 100)}%` : '—'}
                                </TableCell>
                                <TableCell>{formatDate(p.predicted_at)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </>
          )}
        </Stack>
      )}
    </Box>
  );
}
