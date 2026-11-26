import { useState } from 'react';
import { Chip, Divider, LinearProgress, Stack, Typography } from '@mui/material';
import GavelOutlinedIcon from '@mui/icons-material/GavelOutlined';
import SectionCard from './SectionCard';
import EmptyState from '../common/EmptyState';
import { getErrorMessage } from '../../utils/helpers';

export default function RetrievedLawsSection({ retrievedLaws, onRetrieveLaws, showSnackbar }) {
  const [isRunning, setIsRunning] = useState(false);

  const handleRun = async () => {
    setIsRunning(true);
    try {
      await onRetrieveLaws(5);
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Could not retrieve laws.'), 'error');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <SectionCard
      title="Retrieved Legal Sections"
      icon={GavelOutlinedIcon}
      actionLabel={retrievedLaws?.length ? 'Re-run retrieval' : 'Retrieve laws'}
      onAction={handleRun}
      isRunning={isRunning}
    >
      {!retrievedLaws || retrievedLaws.length === 0 ? (
        <EmptyState
          title="No laws retrieved yet"
          description="Runs semantic search over the legal knowledge base for provisions relevant to this complaint."
        />
      ) : (
        <Stack divider={<Divider />} spacing={1.5}>
          {retrievedLaws.map((law) => (
            <Stack key={law.id} spacing={0.5}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap">
                <Typography variant="subtitle2">
                  {law.law_title}
                  {law.law_section ? ` — ${law.law_section}` : ''}
                </Typography>
                {law.similarity_score != null && (
                  <Chip size="small" label={`${Math.round(law.similarity_score * 100)}% match`} />
                )}
              </Stack>
              {law.similarity_score != null && (
                <LinearProgress
                  variant="determinate"
                  value={law.similarity_score * 100}
                  sx={{ height: 4, borderRadius: 2 }}
                />
              )}
              {law.retrieved_text && (
                <Typography variant="body2" color="text.secondary">
                  {law.retrieved_text}
                </Typography>
              )}
              {law.source && (
                <Typography variant="caption" color="text.secondary">
                  Source: {law.source}
                </Typography>
              )}
            </Stack>
          ))}
        </Stack>
      )}
    </SectionCard>
  );
}
