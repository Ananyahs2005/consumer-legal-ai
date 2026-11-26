import { Box, Typography } from '@mui/material';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';

/**
 * Generic "nothing here yet" placeholder, used both for pages with
 * no data and for the empty placeholder pages of future modules.
 */
export default function EmptyState({
  icon,
  title = 'Nothing here yet',
  description,
  action,
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 1.5,
        py: 8,
        px: 3,
        color: 'text.secondary',
      }}
    >
      {icon ?? <InboxOutlinedIcon sx={{ fontSize: 48, opacity: 0.5 }} />}
      <Typography variant="h6" color="text.primary">
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" maxWidth={420}>
          {description}
        </Typography>
      )}
      {action}
    </Box>
  );
}
