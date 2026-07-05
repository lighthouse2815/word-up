import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAppSelector } from '../../app/hooks';

export function ProtectedRoute() {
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

  return <Outlet />;
}
