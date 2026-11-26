import { Box, Typography } from '@mui/material';
import ConstructionOutlinedIcon from '@mui/icons-material/ConstructionOutlined';
import EmptyState from '../components/common/EmptyState';

/**
 * Placeholder for pages that belong to later modules (15-17): the
 * business pages, analytics, and knowledge-graph visualizations.
 * Routing and layout are already wired up so those modules only
 * need to replace this component's contents.
 */
export default function PlaceholderPage({ title }) {
  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        {title}
      </Typography>
      <EmptyState
        icon={<ConstructionOutlinedIcon sx={{ fontSize: 48, opacity: 0.5 }} />}
        title="Coming soon"
        description="This page is scaffolded and routed, but its content will be built in a later module."
      />
    </Box>
  );
}
