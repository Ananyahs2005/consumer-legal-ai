import { useMemo } from 'react';
import { Grid } from '@mui/material';
import ChartCard from '../charts/ChartCard';
import DoughnutChartWidget from '../charts/DoughnutChartWidget';
import BarChartWidget from '../charts/BarChartWidget';
import AreaChartWidget from '../charts/AreaChartWidget';
import HorizontalBarChartWidget from '../charts/HorizontalBarChartWidget';
import { getStatusMeta } from '../../utils/constants';
import { groupByDay, groupByField, groupByMonth, topNWithOther } from '../../utils/analyticsUtils';

export default function ComplaintAnalyticsSection({ complaints }) {
  const byCategory = useMemo(() => topNWithOther(groupByField(complaints, 'category'), 6), [complaints]);
  const byStatus = useMemo(() => groupByField(complaints, 'status', 'unknown'), [complaints]);
  const byCompany = useMemo(
    () => topNWithOther(groupByField(complaints, 'company_name', 'Unspecified'), 8),
    [complaints]
  );
  const monthlyTrend = useMemo(() => groupByMonth(complaints, 'created_at', 6), [complaints]);
  const dailyActivity = useMemo(() => groupByDay(complaints, 'created_at', 14), [complaints]);

  const isEmpty = complaints.length === 0;

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={6}>
        <ChartCard title="Complaints by Category" isEmpty={isEmpty} height={280}>
          <DoughnutChartWidget labels={Object.keys(byCategory)} values={Object.values(byCategory)} />
        </ChartCard>
      </Grid>

      <Grid item xs={12} md={6}>
        <ChartCard title="Complaints by Status" isEmpty={isEmpty} height={280}>
          <BarChartWidget
            labels={Object.keys(byStatus).map((s) => getStatusMeta(s).label)}
            values={Object.values(byStatus)}
            label="Complaints"
          />
        </ChartCard>
      </Grid>

      <Grid item xs={12} md={7}>
        <ChartCard
          title="Monthly Complaint Trend"
          subtitle="Last 6 months"
          isEmpty={isEmpty}
          height={280}
        >
          <AreaChartWidget labels={monthlyTrend.labels} values={monthlyTrend.values} label="Complaints" />
        </ChartCard>
      </Grid>

      <Grid item xs={12} md={5}>
        <ChartCard title="Daily Activity" subtitle="Last 14 days" isEmpty={isEmpty} height={280}>
          <BarChartWidget labels={dailyActivity.labels} values={dailyActivity.values} label="Complaints" />
        </ChartCard>
      </Grid>

      <Grid item xs={12}>
        <ChartCard title="Company-wise Complaints" isEmpty={isEmpty} height={Math.max(220, Object.keys(byCompany).length * 36)}>
          <HorizontalBarChartWidget
            labels={Object.keys(byCompany)}
            values={Object.values(byCompany)}
            label="Complaints"
          />
        </ChartCard>
      </Grid>
    </Grid>
  );
}
