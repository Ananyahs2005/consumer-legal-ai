import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * Consistent "titled card with an action button" shell used by every
 * agent section on the Complaint Details page (Analysis, Retrieved
 * Laws, Reasoning, Prediction, Authority, Letters, Evidence).
 */
export default function SectionCard({ title, icon: Icon, actionLabel, onAction, isRunning, disabled, children }) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            {Icon && <Icon color="primary" fontSize="small" />}
            <Typography variant="h6">{title}</Typography>
          </Stack>
          {onAction && (
            <Button
              size="small"
              variant="outlined"
              onClick={onAction}
              disabled={isRunning || disabled}
              startIcon={isRunning ? <LoadingSpinner size={16} /> : null}
            >
              {isRunning ? 'Running…' : actionLabel}
            </Button>
          )}
        </Stack>
        <Box>{children}</Box>
      </CardContent>
    </Card>
  );
}
