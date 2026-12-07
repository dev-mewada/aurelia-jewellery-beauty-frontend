import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { PageLoader } from '../common/StateViews';
import { getSafeRedirectPath } from '../../utils/formatters';

export function ProtectedRoute() {
  const { user, initialized } = useSelector((s) => s.auth);
  const location = useLocation();

  if (!initialized) return <PageLoader />;
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: `${location.pathname}${location.search}` }}
        replace
      />
    );
  }
  return <Outlet />;
}

export function AdminRoute() {
  const { user, initialized } = useSelector((s) => s.auth);
  const location = useLocation();

  if (!initialized) return <PageLoader />;
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: `${location.pathname}${location.search}` }}
        replace
      />
    );
  }
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return <Outlet />;
}

export function GuestOnlyRoute() {
  const { user, initialized } = useSelector((s) => s.auth);
  const location = useLocation();

  if (!initialized) return <PageLoader />;
  if (user) {
    const defaultTarget = user.role === 'admin' ? '/admin' : '/account';
    const target = getSafeRedirectPath(location.state?.from, defaultTarget);
    return <Navigate to={target} replace />;
  }
  return <Outlet />;
}
