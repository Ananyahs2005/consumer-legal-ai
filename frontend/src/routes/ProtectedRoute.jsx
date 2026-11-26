import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PageLoader from '../components/common/PageLoader';
import { ROUTES } from '../utils/constants';

/**
 * Guards nested routes behind authentication. While the session is
 * being restored from storage, shows a loader instead of flashing the
 * login page. Once resolved, redirects to /login (preserving the
 * intended destination) if there's no authenticated user.
 */
export default function ProtectedRoute() {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <PageLoader label="Restoring your session…" />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />;
  }

  return <Outlet />;
}
