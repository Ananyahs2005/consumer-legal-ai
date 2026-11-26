import { useState } from 'react';
import { Alert, Chip, Divider, Stack, Typography } from '@mui/material';
import BalanceOutlinedIcon from '@mui/icons-material/BalanceOutlined';
import SectionCard from './SectionCard';
import EmptyState from '../common/EmptyState';
import { getErrorMessage } from '../../utils/helpers';

export default function ReasoningSection({ reasoning, hasRetrievedLaws, onRunReasoning, showSnackbar }) {
  const [isRunning, setIsRunning] = useState(false);

  const handleRun = async () => {
    setIsRunning(true);
    try {
      await onRunReasoning();
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Legal reasoning failed.'), 'error');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <SectionCard
      title="Legal Reasoning"
      icon={BalanceOutlinedIcon}
      actionLabel="Run reasoning"
      onAction={handleRun}
      isRunning={isRunning}
      disabled={!hasRetrievedLaws}
    >
      {!hasRetrievedLaws && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Retrieve legal sections first — reasoning explains how those laws apply.
        </Alert>
      )}
      {!reasoning ? (
        <EmptyState
          title="Not run yet"
          description="Explains why the retrieved laws apply and what rights they give you. Computed live — not saved, so run it again any time."
        />
      ) : (
        <Stack spacing={1.5}>
          <Typography variant="body2">{reasoning.reasoning_summary}</Typography>
          {reasoning.rights_explanation && (
            <>
              <Divider />
              <Typography variant="body2" color="text.secondary">
                <strong>Your rights:</strong> {reasoning.rights_explanation}
              </Typography>
            </>
          )}
          {reasoning.law_applicability?.length > 0 && (
            <>
              <Divider />
              <Stack spacing={1}>
                {reasoning.law_applicability.map((item, idx) => (
                  <Stack key={idx} direction="row" spacing={1} alignItems="flex-start">
                    <Chip
                      size="small"
                      label={item.applies ? 'Applies' : 'Not applicable'}
                      color={item.applies ? 'success' : 'default'}
                    />
                    <Typography variant="body2">
                      <strong>
                        {item.law_title}
                        {item.law_section ? ` — ${item.law_section}` : ''}:
                      </strong>{' '}
                      {item.explanation}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </>
          )}
          <Divider />
          <Stack direction="row" flexWrap="wrap" gap={1}>
            <Chip
              size="small"
              label={`Law match: ${Math.round(reasoning.confidence.law_match_confidence * 100)}%`}
            />
            <Chip
              size="small"
              label={`Complaint match: ${Math.round(reasoning.confidence.complaint_match_confidence * 100)}%`}
            />
            <Chip
              size="small"
              color="primary"
              label={`Overall: ${Math.round(reasoning.confidence.overall_confidence * 100)}%`}
            />
          </Stack>
        </Stack>
      )}
    </SectionCard>
  );
}
