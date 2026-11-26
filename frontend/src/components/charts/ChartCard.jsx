import { Box, Card, CardContent, Stack, Typography } from '@mui/material';
import PageLoader from '../common/PageLoader';
import ErrorState from '../common/ErrorState';
import EmptyState from '../common/EmptyState';
import { getErrorMessage } from '../../utils/helpers';

/**
 * Consistent shell for every chart on the Dashboard/Analytics pages:
 * a titled card with a fixed-height, responsive container for the
 * chart itself (Chart.js needs a sized parent when
 * maintainAspectRatio is false), plus the standard loading/error/
 * empty states so charts never render on incomplete data.
 */
export default function ChartCard({
  title,
  subtitle,
  height = 280,
  isLoading,
  error,
  onRetry,
  isEmpty,
  emptyMessage = 'No data yet',
  children,
}) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Stack spacing={0.25} sx={{ mb: 2 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Stack>

        <Box sx={{ position: 'relative', height, width: '100%' }}>
          {isLoading && <PageLoader fullScreen={false} label="" />}
          {!isLoading && error && (
            <ErrorState message={getErrorMessage(error, 'Could not load this chart.')} onRetry={onRetry} />
          )}
          {!isLoading && !error && isEmpty && <EmptyState title={emptyMessage} />}
          {!isLoading && !error && !isEmpty && children}
        </Box>
      </CardContent>
    </Card>
  );
}
