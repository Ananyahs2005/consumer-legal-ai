import { useMemo } from 'react';
import { Alert, Grid } from '@mui/material';
import ChartCard from '../charts/ChartCard';
import HorizontalBarChartWidget from '../charts/HorizontalBarChartWidget';
import LineChartWidget from '../charts/LineChartWidget';
import { groupByField, groupByMonth, topNWithOther } from '../../utils/analyticsUtils';

export default function AuthorityAnalyticsSection({ authorityRecommendations }) {
  const byAuthority = useMemo(
    () => topNWithOther(groupByField(authorityRecommendations, 'authority_name'), 8),
    [authorityRecommendations]
  );
  const monthlyTrend = useMemo(
    () => groupByMonth(authorityRecommendations, 'generated_at', 6),
    [authorityRecommendations]
  );
  const isEmpty = authorityRecommendations.length === 0;

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Alert severity="info">
          The backend doesn&apos;t track case outcomes for authority recommendations, so
          &quot;success trends&quot; can&apos;t be shown here. What&apos;s below is real: how often
          each authority is recommended, and how that&apos;s trended over time.
        </Alert>
      </Grid>

      <Grid item xs={12} md={6}>
        <ChartCard
          title="Recommendation Frequency"
          subtitle="By authority"
          isEmpty={isEmpty}
          height={Math.max(220, Object.keys(byAuthority).length * 36)}
        >
          <HorizontalBarChartWidget
            labels={Object.keys(byAuthority)}
            values={Object.values(byAuthority)}
            label="Recommendations"
          />
        </ChartCard>
      </Grid>

      <Grid item xs={12} md={6}>
        <ChartCard title="Recommendations Over Time" subtitle="Last 6 months" isEmpty={isEmpty} height={280}>
          <LineChartWidget
            labels={monthlyTrend.labels}
            datasets={[{ label: 'Recommendations', data: monthlyTrend.values }]}
          />
        </ChartCard>
      </Grid>
    </Grid>
  );
}
