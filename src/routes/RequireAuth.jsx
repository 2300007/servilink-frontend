import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { homeFor, PATHS } from './paths.js';

// Guards a group of routes by role. Guests go to the right sign-in page and come back after (?next=).
export default function RequireAuth({ role }) {
  const { user } = useAuth();
  const location = useLocation();
  const next = encodeURIComponent(location.pathname + location.search);

  if (!user) {
    const to = role === 'admin' ? PATHS.adminLogin : `${PATHS.login}?role=${role}&next=${next}`;
    return <Navigate to={to} replace />;
  }
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}
