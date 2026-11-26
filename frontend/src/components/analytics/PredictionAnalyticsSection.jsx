import { useMemo } from 'react';
import { Alert, Grid } from '@mui/material';
import ChartCard from '../charts/ChartCard';
import DoughnutChartWidget from '../charts/DoughnutChartWidget';
import PieChartWidget from '../charts/PieChartWidget';
import StatCard from '../ui/StatCard';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import { confidenceDistribution, outcomeFrequency, average } from '../../utils/analyticsUtils';

export default function PredictionAnalyticsSection({ predictions }) {
  const confidence = useMemo(() => confidenceDistribution(predictions), [predictions]);
  const outcomes = useMemo(() => outcomeFrequency(predictions), [predictions]);
  const avgConfidence = useMemo(() => average(predictions, 'confidence_score'), [predictions]);
  const isEmpty = predictions.length === 0;

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Alert severity="info">
          Prediction accuracy (comparing predictions to real-world case outcomes) isn&apos;t shown
          here — the backend doesn&apos;t yet record actual outcomes to compare predictions against.
          The charts below summarize the model&apos;s own output: confidence and predicted-outcome
          distribution across your predictions.
        </Alert>
      </Grid>

      <Grid item xs={12} sm={4}>
        <StatCard
          icon={InsightsOutlinedIcon}
          label="Total Predictions"
          value={predictions.length}
        />
      </Grid>
      <Grid item xs={12} sm={4}>
        <StatCard
          icon={InsightsOutlinedIcon}
          label="Average Confidence"
          value={avgConfidence != null ? `${Math.round(avgConfidence * 100)}%` : '—'}
          color="secondary"
        />
      </Grid>
      <Grid item xs={12} sm={4}>
        <StatCard
          icon={InsightsOutlinedIcon}
          label="Most Likely Outcome"
          value={
            Object.entries(outcomes).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'
          }
          color="success"
        />
      </Grid>

      <Grid item xs={12} md={6}>
        <ChartCard
          title="Confidence / Risk Level Distribution"
          subtitle="High confidence = lower outcome risk"
          isEmpty={isEmpty}
          height={280}
        >
          <DoughnutChartWidget labels={Object.keys(confidence)} values={Object.values(confidence)} />
        </ChartCard>
      </Grid>

      <Grid item xs={12} md={6}>
        <ChartCard title="Predicted Outcome Frequency" subtitle="Highest-probability outcome per prediction" isEmpty={isEmpty} height={280}>
          <PieChartWidget labels={Object.keys(outcomes)} values={Object.values(outcomes)} />
        </ChartCard>
      </Grid>
    </Grid>
  );
}
