import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PageLoader from '../components/common/PageLoader';
import { ROUTES, USER_ROLES } from '../utils/constants';

/**
 * Guards routes that require the `admin` role. Assumes it is rendered
 * inside <ProtectedRoute>, so an authenticated `user` is already
 * available by the time this runs.
 */
export default function AdminRoute() {
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return <PageLoader label="Loading…" />;
  }

  if (user?.role !== USER_ROLES.ADMIN) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <Outlet />;
}
