import { useState } from 'react';
import { Chip, Divider, LinearProgress, Stack, Typography } from '@mui/material';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import SectionCard from './SectionCard';
import EmptyState from '../common/EmptyState';
import { formatDate, getErrorMessage } from '../../utils/helpers';

/**
 * Confidence bands used to label a prediction's confidence_score as a
 * "risk level" for the outcome estimate — a simple client-side
 * grouping of the real confidence_score value, not a separate metric
 * the backend computes.
 */
function confidenceLabel(score) {
  if (score == null) return null;
  if (score >= 0.7) return { label: 'High confidence', color: 'success' };
  if (score >= 0.4) return { label: 'Medium confidence', color: 'warning' };
  return { label: 'Low confidence', color: 'error' };
}

function ProbabilityRow({ label, value }) {
  if (value == null) return null;
  return (
    <Stack spacing={0.5}>
      <Stack direction="row" justifyContent="space-between">
        <Typography variant="body2">{label}</Typography>
        <Typography variant="body2" fontWeight={600}>
          {Math.round(value * 100)}%
        </Typography>
      </Stack>
      <LinearProgress variant="determinate" value={value * 100} sx={{ height: 6, borderRadius: 3 }} />
    </Stack>
  );
}

export default function PredictionSection({ predictions, onPredictOutcome, showSnackbar }) {
  const [isRunning, setIsRunning] = useState(false);
  const latest = predictions?.[0];

  const handleRun = async () => {
    setIsRunning(true);
    try {
      await onPredictOutcome();
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Outcome prediction failed.'), 'error');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <SectionCard
      title="Outcome Prediction"
      icon={InsightsOutlinedIcon}
      actionLabel={predictions?.length ? 'Re-run prediction' : 'Predict outcome'}
      onAction={handleRun}
      isRunning={isRunning}
    >
      {!latest ? (
        <EmptyState
          title="No prediction yet"
          description="Estimates refund/replacement/compensation probabilities using the trained outcome-prediction model."
        />
      ) : (
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            {confidenceLabel(latest.confidence_score) && (
              <Chip
                size="small"
                label={confidenceLabel(latest.confidence_score).label}
                color={confidenceLabel(latest.confidence_score).color}
              />
            )}
            <Typography variant="caption" color="text.secondary">
              Predicted {formatDate(latest.predicted_at)}
            </Typography>
          </Stack>
          <ProbabilityRow label="Refund" value={latest.refund_probability} />
          <ProbabilityRow label="Replacement" value={latest.replacement_probability} />
          <ProbabilityRow label="Compensation" value={latest.compensation_probability} />
          {latest.explanation && (
            <>
              <Divider />
              <Typography variant="body2" color="text.secondary">
                {latest.explanation}
              </Typography>
            </>
          )}

          {predictions.length > 1 && (
            <>
              <Divider />
              <Typography variant="body2" fontWeight={600}>
                Prediction history
              </Typography>
              <Stack spacing={1}>
                {predictions.slice(1).map((p) => (
                  <Stack key={p.id} direction="row" justifyContent="space-between">
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(p.predicted_at)}
                    </Typography>
                    <Typography variant="caption">
                      Refund {p.refund_probability != null ? `${Math.round(p.refund_probability * 100)}%` : '—'} ·{' '}
                      Replacement{' '}
                      {p.replacement_probability != null ? `${Math.round(p.replacement_probability * 100)}%` : '—'} ·{' '}
                      Compensation{' '}
                      {p.compensation_probability != null ? `${Math.round(p.compensation_probability * 100)}%` : '—'}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </>
          )}
        </Stack>
      )}
    </SectionCard>
  );
}
