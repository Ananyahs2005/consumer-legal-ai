import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout';
import AppLayout from '../components/layout/AppLayout';
import ProtectedRoute from './ProtectedRoute';
import PublicOnlyRoute from './PublicOnlyRoute';
import AdminRoute from './AdminRoute';
import PageLoader from '../components/common/PageLoader';

import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ComplaintSubmissionPage from '../pages/ComplaintSubmissionPage';
import ComplaintHistoryPage from '../pages/ComplaintHistoryPage';
import ComplaintDetailsPage from '../pages/ComplaintDetailsPage';
import GeneratedLettersPage from '../pages/GeneratedLettersPage';
import PredictionsPage from '../pages/PredictionsPage';
import AuthorityRecommendationPage from '../pages/AuthorityRecommendationPage';
import ProfilePage from '../pages/ProfilePage';
import SettingsPage from '../pages/SettingsPage';
import AdminDashboardPage from '../pages/AdminDashboardPage';
import NotFoundPage from '../pages/NotFoundPage';

import { ROUTES } from '../utils/constants';

// Module 16: Dashboard, Analytics, and Knowledge Graph pull in
// Chart.js and React Flow — both sizeable libraries — so they're
// code-split with React.lazy rather than bundled into the main chunk.
const DashboardPage = lazy(() => import('../pages/DashboardPage'));
const AnalyticsPage = lazy(() => import('../pages/AnalyticsPage'));
const KnowledgeGraphPage = lazy(() => import('../pages/KnowledgeGraphPage'));

function LazyPage({ children }) {
  return <Suspense fallback={<PageLoader fullScreen={false} label="Loading…" />}>{children}</Suspense>;
}

/**
 * Single source of truth for the app's routes.
 *
 * Module 15 note: all business pages are now real, backend-wired
 * pages. The only structural addition versus Module 14 is the
 * `/complaints/:complaintId` detail route, required for the
 * Complaint Details page — every other path is unchanged.
 *
 * Module 16 note: no path changed — Dashboard, Analytics, and
 * Knowledge Graph are now lazy-loaded for performance, but still
 * render at the same routes as before.
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<HomePage />} />

      {/* Public-only routes */}
      <Route element={<PublicOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
        </Route>
      </Route>

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route
            path={ROUTES.DASHBOARD}
            element={
              <LazyPage>
                <DashboardPage />
              </LazyPage>
            }
          />
          <Route path={ROUTES.COMPLAINTS} element={<ComplaintSubmissionPage />} />
          <Route path={ROUTES.COMPLAINT_DETAIL} element={<ComplaintDetailsPage />} />
          <Route path={ROUTES.HISTORY} element={<ComplaintHistoryPage />} />
          <Route path={ROUTES.PREDICTIONS} element={<PredictionsPage />} />
          <Route path={ROUTES.LETTERS} element={<GeneratedLettersPage />} />
          <Route path={ROUTES.AUTHORITY} element={<AuthorityRecommendationPage />} />
          <Route
            path={ROUTES.GRAPH}
            element={
              <LazyPage>
                <KnowledgeGraphPage />
              </LazyPage>
            }
          />
          <Route
            path={ROUTES.ANALYTICS}
            element={
              <LazyPage>
                <AnalyticsPage />
              </LazyPage>
            }
          />
          <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />

          <Route element={<AdminRoute />}>
            <Route path={ROUTES.ADMIN} element={<AdminDashboardPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
