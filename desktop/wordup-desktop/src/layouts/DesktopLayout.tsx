import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

import { useAppDispatch } from '../app/hooks';
import { DesktopHeader } from '../components/layout/DesktopHeader';
import { DesktopSidebar } from '../components/layout/DesktopSidebar';
import { logout } from '../features/auth/authSlice';
import { baseApi } from '../services/baseApi';

export function DesktopLayout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  function handleLogout(): void {
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
    setIsSidebarOpen(false);
    navigate('/login', { replace: true });
  }

  return (
    <div className="notebook-shell">
      {isSidebarOpen ? (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-[color:var(--ink)]/20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
          type="button"
        />
      ) : null}

      <DesktopSidebar
        mobile
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
        open={isSidebarOpen}
      />

      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-4 px-3 py-4 sm:gap-5 sm:px-5 sm:py-5 lg:gap-6 lg:px-8 lg:py-6">
        <DesktopSidebar onLogout={handleLogout} />
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <DesktopHeader onOpenSidebar={() => setIsSidebarOpen(true)} />
          <main className="min-w-0 flex-1 pb-3 sm:pb-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
