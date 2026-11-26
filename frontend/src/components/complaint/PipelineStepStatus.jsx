import { Box, Chip, Stack, Typography } from '@mui/material';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';

const STEP_LABELS = {
  analysis: 'Analysis',
  retrieval: 'Legal Retrieval',
  reasoning: 'Legal Reasoning',
  prediction: 'Outcome Prediction',
  authority_recommendation: 'Authority Recommendation',
  generation: 'Letter Generation',
};

/** Renders the CoordinatorResult.step_status map as a row of success/failed chips. */
export default function PipelineStepStatus({ stepStatus }) {
  if (!stepStatus) return null;

  const entries = Object.entries(stepStatus);

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
        Pipeline run result
      </Typography>
      <Stack direction="row" flexWrap="wrap" gap={1}>
        {entries.map(([step, { status, error }]) => (
          <Chip
            key={step}
            size="small"
            icon={status === 'success' ? <CheckCircleOutlineOutlinedIcon /> : <ErrorOutlineOutlinedIcon />}
            label={STEP_LABELS[step] || step}
            color={status === 'success' ? 'success' : 'error'}
            variant="outlined"
            title={error || undefined}
          />
        ))}
      </Stack>
    </Box>
  );
}
