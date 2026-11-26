import { useMemo } from 'react';
import { Alert, Grid } from '@mui/material';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ChartCard from '../charts/ChartCard';
import HorizontalBarChartWidget from '../charts/HorizontalBarChartWidget';
import StatCard from '../ui/StatCard';
import { groupByField, topNWithOther } from '../../utils/analyticsUtils';

/**
 * The backend has no user-management or session-tracking endpoint, so
 * registrations, active-session counts, and engagement metrics aren't
 * available. What IS real and derivable: every complaint carries the
 * submitting user's ID (visible to admins across all complaints), so
 * this shows complaint activity per user — a genuine, if partial,
 * proxy for user activity.
 */
export default function UserAnalyticsSection({ complaints }) {
  const byUser = useMemo(() => {
    const counts = groupByField(
      complaints.map((c) => ({ ...c, userLabel: `User #${c.user_id}` })),
      'userLabel'
    );
    return topNWithOther(counts, 10);
  }, [complaints]);

  const distinctUserCount = useMemo(
    () => new Set(complaints.map((c) => c.user_id)).size,
    [complaints]
  );

  const isEmpty = complaints.length === 0;

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Alert severity="info">
          The current API has no user-management endpoint, so registration dates and
          engagement/session metrics aren&apos;t available. The figures below are
          real — derived from the <code>user_id</code> on each complaint, which
          admins can see across every user.
        </Alert>
      </Grid>

      <Grid item xs={12} sm={6}>
        <StatCard icon={GroupOutlinedIcon} label="Users with Activity" value={distinctUserCount} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <StatCard
          icon={DescriptionOutlinedIcon}
          label="Total Complaints (all users)"
          value={complaints.length}
          color="secondary"
        />
      </Grid>

      <Grid item xs={12}>
        <ChartCard
          title="Complaint Activity by User"
          isEmpty={isEmpty}
          height={Math.max(220, Object.keys(byUser).length * 36)}
        >
          <HorizontalBarChartWidget labels={Object.keys(byUser)} values={Object.values(byUser)} label="Complaints" />
        </ChartCard>
      </Grid>
    </Grid>
  );
}
