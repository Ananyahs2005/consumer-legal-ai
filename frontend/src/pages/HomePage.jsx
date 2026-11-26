import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PageLoader from '../components/common/PageLoader';
import { ROUTES } from '../utils/constants';

/**
 * Root route. Sends authenticated users to the dashboard and
 * everyone else to the login page.
 */
export default function HomePage() {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return <PageLoader label="Loading…" />;
  }

  return <Navigate to={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.LOGIN} replace />;
}
