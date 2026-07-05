import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAppSelector } from '../../app/hooks';

export function AdminRoute() {
  const location = useLocation();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (user.role !== 'ADMIN') {
    return <Navigate to="/student/dashboard" replace />;
  }

  return <Outlet />;
}
