import { useState } from 'react';
import {
  BarChart3,
  BookCopy,
  FileBadge2,
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { logout } from '../../features/auth/authSlice';
import { baseApi } from '../../services/baseApi';
import { cn } from '../../utils/cn';
import { HandDrawnButton } from '../common/HandDrawnButton';
import { PaperCard } from '../common/PaperCard';
import { StickyNote } from '../common/StickyNote';

const adminNavItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/topics', label: 'Topics', icon: BookCopy },
  { to: '/admin/vocabularies', label: 'Vocabularies', icon: BookCopy },
  { to: '/admin/quizzes', label: 'Quizzes', icon: FileBadge2 },
  { to: '/admin/games', label: 'Games', icon: Gamepad2 },
  { to: '/admin/achievements', label: 'Achievements', icon: FileBadge2 },
  { to: '/admin/statistics', label: 'Statistics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

type AdminSidebarContentProps = {
  onClose?: () => void;
  showCloseButton?: boolean;
};

function AdminSidebarContent({
  onClose,
  showCloseButton = false,
}: AdminSidebarContentProps) {
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[color:var(--ink)] text-[color:var(--paper)] shadow-[var(--shadow-soft)]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/60">
            WordUp Admin
          </p>
          <h1 className="text-2xl font-black">Control Panel</h1>
          <p className="text-sm text-[color:var(--ink)]/72">
            Quản lý hệ thống với điều hướng gọn, rõ và đúng quyền.
          </p>
        </div>

        {showCloseButton ? (
          <button
            aria-label="Close admin menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--line)]/40 bg-[color:var(--surface-strong)] text-[color:var(--ink)] shadow-[var(--shadow-soft)]"
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <nav className="space-y-1">
        {adminNavItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              onClick={onClose}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-[20px] px-3 py-3 text-sm font-medium text-[color:var(--ink)]/72 hover:bg-[color:var(--paper)]/95 hover:shadow-[var(--shadow-soft)]',
                  isActive &&
                    'bg-[linear-gradient(135deg,var(--pink),var(--surface-strong))] text-[color:var(--ink)] shadow-[var(--shadow-soft)]',
                )
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <StickyNote className="rotate-0" tone="yellow">
        <p className="text-sm font-semibold text-[color:var(--ink)]">Admin mode</p>
        <p className="mt-2 text-sm leading-6 text-[color:var(--ink)]/72">
          Tập trung vào vận hành và quản lý nội dung, không cần giao diện quá cầu kỳ.
        </p>
      </StickyNote>
    </>
  );
}

export function AdminLayout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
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
          aria-label="Close admin navigation"
          className="fixed inset-0 z-40 bg-[color:var(--ink)]/20 xl:hidden"
          onClick={() => setIsSidebarOpen(false)}
          type="button"
        />
      ) : null}

      <PaperCard
        className={cn(
          'fixed inset-y-3 left-3 z-50 w-[min(84vw,320px)] max-w-full space-y-5 transition-transform duration-200 ease-[var(--ease-bounce)] xl:hidden',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-[120%]',
        )}
      >
        <AdminSidebarContent onClose={() => setIsSidebarOpen(false)} showCloseButton />
      </PaperCard>

      <div className="mx-auto max-w-[1600px] px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-6">
        <div className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
          <PaperCard className="hidden space-y-5 xl:flex xl:flex-col">
            <AdminSidebarContent />
          </PaperCard>

          <div className="min-w-0 space-y-6">
            <header className="rounded-[30px] border-2 border-[color:var(--line)]/32 bg-[color:var(--surface)] px-4 py-4 shadow-[var(--shadow-soft)] sm:px-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-3">
                  <button
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[color:var(--line)]/40 bg-[color:var(--paper)] text-[color:var(--ink)] shadow-[var(--shadow-soft)] xl:hidden"
                    onClick={() => setIsSidebarOpen(true)}
                    type="button"
                  >
                    <Menu className="h-5 w-5" />
                  </button>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/55">
                      Administrator
                    </p>
                    <h2 className="mt-1 text-2xl font-black leading-tight sm:text-[2rem]">
                      {user?.fullName ?? 'WordUp Admin'}
                    </h2>
                  </div>
                </div>

                <HandDrawnButton onClick={handleLogout} variant="secondary">
                  <LogOut className="mr-2 h-4 w-4" />
                  Đăng xuất
                </HandDrawnButton>
              </div>
            </header>

            <main className="min-w-0 pb-3 sm:pb-6">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
