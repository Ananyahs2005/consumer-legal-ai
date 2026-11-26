import { useState } from 'react';
import { Chip, Divider, Stack, Typography } from '@mui/material';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import SectionCard from './SectionCard';
import EmptyState from '../common/EmptyState';
import { getErrorMessage } from '../../utils/helpers';

/**
 * The backend doesn't persist analysis results as their own record —
 * only the fields it auto-fills onto the complaint (category, company,
 * product) survive a page reload. `analysis` here is whatever the most
 * recent "Run Analysis" call in this session returned.
 */
export default function AnalysisSection({ analysis, onRunAnalysis, showSnackbar }) {
  const [isRunning, setIsRunning] = useState(false);

  const handleRun = async () => {
    setIsRunning(true);
    try {
      await onRunAnalysis();
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Analysis failed.'), 'error');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <SectionCard
      title="Complaint Analysis"
      icon={PsychologyOutlinedIcon}
      actionLabel="Run analysis"
      onAction={handleRun}
      isRunning={isRunning}
    >
      {!analysis ? (
        <EmptyState
          title="Not run yet"
          description="Extracts category, company, key entities, and a confidence score from your complaint text. Computed live — not saved, so run it again any time."
        />
      ) : (
        <Stack spacing={1.5}>
          <Typography variant="body2">{analysis.issue_summary}</Typography>
          <Divider />
          <Stack direction="row" flexWrap="wrap" gap={1}>
            {analysis.category && <Chip size="small" label={`Category: ${analysis.category}`} />}
            {analysis.company_name && <Chip size="small" label={`Company: ${analysis.company_name}`} />}
            {analysis.product_or_service && (
              <Chip size="small" label={`Product/Service: ${analysis.product_or_service}`} />
            )}
            <Chip
              size="small"
              color="primary"
              label={`Confidence: ${Math.round(analysis.confidence_score * 100)}%`}
            />
          </Stack>
          {analysis.timeline_description && (
            <Typography variant="body2" color="text.secondary">
              <strong>Timeline:</strong> {analysis.timeline_description}
            </Typography>
          )}
          {analysis.key_entities?.length > 0 && (
            <Stack direction="row" flexWrap="wrap" gap={0.5}>
              {analysis.key_entities.map((entity, idx) => (
                <Chip key={`${entity}-${idx}`} size="small" variant="outlined" label={entity} />
              ))}
            </Stack>
          )}
        </Stack>
      )}
    </SectionCard>
  );
}
