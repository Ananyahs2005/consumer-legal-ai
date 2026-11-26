import { useState } from 'react';
import { Box, IconButton, Tab, Tabs, Tooltip, Typography } from '@mui/material';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import { useAnalyticsBundle } from '../hooks/useAnalyticsBundle';
import { useAuth } from '../hooks/useAuth';
import PageLoader from '../components/common/PageLoader';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import ComplaintAnalyticsSection from '../components/analytics/ComplaintAnalyticsSection';
import PredictionAnalyticsSection from '../components/analytics/PredictionAnalyticsSection';
import AuthorityAnalyticsSection from '../components/analytics/AuthorityAnalyticsSection';
import UserAnalyticsSection from '../components/analytics/UserAnalyticsSection';
import { getErrorMessage } from '../utils/helpers';
import { USER_ROLES } from '../utils/constants';

const TABS = ['complaints', 'predictions', 'authorities', 'users'];

export default function AnalyticsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === USER_ROLES.ADMIN;
  const [tab, setTab] = useState('complaints');

  const { complaints, predictions, authorityRecommendations, isLoading, error, refetch } = useAnalyticsBundle();

  const visibleTabs = isAdmin ? TABS : TABS.filter((t) => t !== 'users');

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Analytics
          </Typography>
          <Typography variant="body1" color="text.secondary">
            A statistical breakdown of your complaints, predictions, and recommendations.
          </Typography>
        </Box>
        <Tooltip title="Refresh">
          <IconButton onClick={refetch}>
            <RefreshOutlinedIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Tabs
        value={tab}
        onChange={(_, value) => setTab(value)}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab value="complaints" label="Complaints" />
        <Tab value="predictions" label="Predictions" />
        <Tab value="authorities" label="Authorities" />
        {isAdmin && <Tab value="users" label="Users" />}
      </Tabs>

      {isLoading && <PageLoader fullScreen={false} label="Loading analytics…" />}

      {!isLoading && error && (
        <ErrorState message={getErrorMessage(error, 'Could not load analytics.')} onRetry={refetch} />
      )}

      {!isLoading && !error && (!complaints || complaints.length === 0) && (
        <EmptyState title="No data yet" description="Submit a complaint to start seeing analytics here." />
      )}

      {!isLoading && !error && complaints && complaints.length > 0 && (
        <>
          {tab === 'complaints' && <ComplaintAnalyticsSection complaints={complaints} />}
          {tab === 'predictions' && <PredictionAnalyticsSection predictions={predictions} />}
          {tab === 'authorities' && (
            <AuthorityAnalyticsSection authorityRecommendations={authorityRecommendations} />
          )}
          {tab === 'users' && isAdmin && <UserAnalyticsSection complaints={complaints} />}
        </>
      )}
    </Box>
  );
}
