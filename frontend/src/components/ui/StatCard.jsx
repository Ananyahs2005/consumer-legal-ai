import { Box, Card, CardContent, Skeleton, Typography } from '@mui/material';

/**
 * Compact stat tile: an icon, a big number, and a label. Reused across
 * the Dashboard, Analytics, and Admin Dashboard pages so their summary
 * cards stay visually consistent.
 */
export default function StatCard({ icon: Icon, label, value, color = 'primary', loading = false }) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {Icon && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: `${color}.main`,
              color: `${color}.contrastText`,
              flexShrink: 0,
            }}
          >
            <Icon />
          </Box>
        )}
        <Box sx={{ minWidth: 0 }}>
          {loading ? (
            <Skeleton width={56} height={32} />
          ) : (
            <Typography variant="h5" fontWeight={700} noWrap>
              {value}
            </Typography>
          )}
          <Typography variant="body2" color="text.secondary" noWrap>
            {label}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
