import { useState } from 'react';
import { Chip, Divider, Stack, Typography } from '@mui/material';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import SectionCard from './SectionCard';
import EmptyState from '../common/EmptyState';
import { getErrorMessage } from '../../utils/helpers';

export default function AuthoritySection({ recommendations, hasCategory, onRecommendAuthorities, showSnackbar }) {
  const [isRunning, setIsRunning] = useState(false);

  const handleRun = async () => {
    setIsRunning(true);
    try {
      await onRecommendAuthorities();
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Could not generate authority recommendations.'), 'error');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <SectionCard
      title="Authority Recommendation"
      icon={AccountBalanceOutlinedIcon}
      actionLabel={recommendations?.length ? 'Re-run' : 'Recommend authorities'}
      onAction={handleRun}
      isRunning={isRunning}
      disabled={!hasCategory}
    >
      {!hasCategory && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Run analysis first so this complaint has a category — recommendations are based on it.
        </Typography>
      )}
      {!recommendations || recommendations.length === 0 ? (
        <EmptyState
          title="No recommendations yet"
          description="Suggests the right consumer-protection authorities to escalate this complaint to."
        />
      ) : (
        <Stack divider={<Divider />} spacing={1.5}>
          {recommendations.map((rec) => (
            <Stack key={rec.id} spacing={0.5}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="subtitle2">{rec.authority_name}</Typography>
                {rec.authority_type && <Chip size="small" variant="outlined" label={rec.authority_type} />}
              </Stack>
              {rec.reason && (
                <Typography variant="body2" color="text.secondary">
                  {rec.reason}
                </Typography>
              )}
            </Stack>
          ))}
        </Stack>
      )}
    </SectionCard>
  );
}
