import { Box, Typography } from '@mui/material';
import { APP_NAME } from '../../utils/constants';

/** Minimal footer shown at the bottom of the main content area. */
export default function Footer() {
  return (
    <Box component="footer" sx={{ py: 2, textAlign: 'center' }}>
      <Typography variant="caption" color="text.secondary">
        © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
      </Typography>
    </Box>
  );
}
