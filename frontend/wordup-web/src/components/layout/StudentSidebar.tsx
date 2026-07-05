import {
  BookOpenText,
  BrainCircuit,
  ChartColumn,
  Gamepad2,
  Heart,
  LayoutDashboard,
  LogOut,
  Medal,
  MessageSquareHeart,
  MessagesSquare,
  NotebookPen,
  Trophy,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

import lightbulbTip from '../../assets/wordup_notebook_asset_pack/stickers/lightbulb-tip.svg';
import wordupLogo from '../../assets/wordup_notebook_asset_pack/stickers/wordup-logo.svg';
import { cn } from '../../utils/cn';
import { HandDrawnButton } from '../common/HandDrawnButton';

export const studentNavItems = [
  { to: '/student/dashboard', label: 'Trang chủ', icon: LayoutDashboard },
  { to: '/student/topics', label: 'Từ vựng', icon: BookOpenText },
  { to: '/student/review', label: 'Ôn tập', icon: BrainCircuit },
  { to: '/student/practice-lab', label: 'Practice Lab', icon: NotebookPen },
  { to: '/student/quizzes', label: 'Quiz', icon: BookOpenText },
  { to: '/student/games/matching', label: 'Trò chơi', icon: Gamepad2 },
  { to: '/student/favorites', label: 'Yêu thích', icon: Heart },
  { to: '/student/progress', label: 'Tiến độ', icon: ChartColumn },
  { to: '/student/achievements', label: 'Thành tích', icon: Trophy },
  { to: '/student/community', label: 'Cộng đồng', icon: UsersRound },
  { to: '/student/chat', label: 'Chat', icon: MessagesSquare },
  { to: '/student/leaderboard', label: 'BXH', icon: Medal },
  { to: '/student/profile', label: 'Hồ sơ', icon: UserRound },
  { to: '/student/ai-assistant', label: 'AI Assistant', icon: MessageSquareHeart },
];

const navSections = [
  {
    title: 'Học tập',
    items: studentNavItems.slice(0, 6),
  },
  {
    title: 'Tiến độ',
    items: studentNavItems.slice(6, 9),
  },
  {
    title: 'Công cụ',
    items: studentNavItems.slice(9),
  },
];

type StudentSidebarProps = {
  mobile?: boolean;
  open?: boolean;
  onClose?: () => void;
  onLogout: () => void;
};

export function StudentSidebar({
  mobile = false,
  open = false,
  onClose,
  onLogout,
}: StudentSidebarProps) {
  return (
    <aside
      className={cn(
        'flex h-full flex-col rounded-[32px] border border-[color:var(--line)]/22 bg-[color:var(--surface-strong)] p-5 shadow-[0_24px_52px_rgba(24,52,91,0.1)] backdrop-blur-md',
        mobile
          ? [
              'fixed inset-y-3 left-3 z-50 w-[min(84vw,320px)] max-w-full transition-transform duration-200 ease-[var(--ease-bounce)] lg:hidden',
              open ? 'translate-x-0' : '-translate-x-[120%]',
            ]
          : 'hidden w-[278px] shrink-0 lg:flex',
      )}
    >
      <div className="mb-7 rounded-[28px] border border-[#f0cb8f]/70 bg-[linear-gradient(180deg,rgba(255,245,224,0.98)_0%,rgba(255,230,203,0.94)_100%)] px-4 py-6 shadow-[0_18px_34px_rgba(24,52,91,0.18)]">
        <div className="flex items-start justify-between gap-3">
          <img
            alt="WordUp"
            className="h-auto w-[176px] max-w-full drop-shadow-[0_4px_8px_rgba(24,52,91,0.18)]"
            src={wordupLogo}
          />

          {mobile ? (
            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--line)]/28 bg-[color:var(--paper)] text-[color:var(--ink)] shadow-[var(--shadow-soft)]"
              onClick={onClose}
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      <nav className="space-y-6">
        {navSections.map((section) => (
          <div key={section.title} className="space-y-2">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-[color:var(--ink-soft)]">
              {section.title}
            </p>

            <div className="space-y-1.5">
              {section.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={mobile ? onClose : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-[20px] border px-4 py-3 text-[15px] font-medium transition-all',
                        isActive
                          ? 'border-[color:var(--white-border)] bg-[linear-gradient(135deg,var(--nav-active-start),var(--nav-active-end))] text-[color:var(--ink)] shadow-[0_16px_28px_rgba(4,8,16,0.24)]'
                          : 'border-transparent text-[color:var(--ink)]/86 hover:bg-[color:var(--surface-muted)]/96 hover:shadow-[var(--shadow-soft)]',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all',
                            isActive
                              ? 'bg-[color:var(--surface-strong)] shadow-[var(--shadow-soft)]'
                              : 'bg-transparent',
                          )}
                        >
                          <Icon className="h-5 w-5 shrink-0" />
                        </span>
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-auto space-y-5 pt-6">
        <div className="rounded-[26px] border border-[color:var(--success-panel-border)] bg-[linear-gradient(180deg,var(--success-panel-start)_0%,var(--success-panel-end)_100%)] px-4 py-4 shadow-[var(--shadow-soft)]">
          <div className="flex items-start gap-3">
            <img
              alt=""
              aria-hidden="true"
              className="h-12 w-12 shrink-0"
              src={lightbulbTip}
            />
            <div>
              <p className="text-base font-black text-[color:var(--ink)]">Mẹo nhỏ hôm nay</p>
              <p className="mt-2 text-sm leading-7 text-[color:var(--ink)]/84">
                Mỗi phiên học ngắn 10-15 phút thường dễ duy trì hơn một buổi học thật dài.
              </p>
            </div>
          </div>
        </div>

        <HandDrawnButton
          className="w-full justify-center border-[color:var(--line)]/28 bg-[color:var(--surface-muted)]/96"
          onClick={onLogout}
          variant="secondary"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Đăng xuất
        </HandDrawnButton>
      </div>
    </aside>
  );
}
