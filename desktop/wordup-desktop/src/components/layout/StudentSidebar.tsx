import {
  BookOpenText,
  BrainCircuit,
  ChartColumn,
  CreditCard,
  Gamepad2,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageSquareHeart,
  Trophy,
  UserRound,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { cn } from '../../utils/cn';
import { HandDrawnButton } from '../common/HandDrawnButton';
import { StickyNote } from '../common/StickyNote';

export const studentNavItems = [
  { to: '/student/dashboard', label: 'Trang chủ', icon: LayoutDashboard },
  { to: '/student/topics', label: 'Chủ đề', icon: BookOpenText },
  { to: '/student/flashcards', label: 'Flashcards', icon: CreditCard },
  { to: '/student/review', label: 'Ôn tập', icon: BrainCircuit },
  { to: '/student/quizzes', label: 'Quiz', icon: BookOpenText },
  { to: '/student/games/matching', label: 'Trò chơi', icon: Gamepad2 },
  { to: '/student/favorites', label: 'Yêu thích', icon: Heart },
  { to: '/student/progress', label: 'Tiến độ', icon: ChartColumn },
  { to: '/student/achievements', label: 'Thành tích', icon: Trophy },
  { to: '/student/profile', label: 'Hồ sơ', icon: UserRound },
  { to: '/student/ai-assistant', label: 'AI Assistant', icon: MessageSquareHeart },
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
        'flex h-full flex-col rounded-[32px] border-2 border-[color:var(--line)]/35 bg-white/90 p-5 shadow-[var(--shadow-card)] backdrop-blur-md',
        mobile
          ? [
              'fixed inset-y-3 left-3 z-50 w-[min(84vw,320px)] max-w-full transition-transform duration-200 ease-[var(--ease-bounce)] lg:hidden',
              open ? 'translate-x-0' : '-translate-x-[120%]',
            ]
          : 'hidden w-72 shrink-0 lg:flex',
      )}
    >
      <div className="mb-6 flex items-start justify-between gap-4 rounded-[26px] bg-[linear-gradient(135deg,rgba(255,232,154,0.94),rgba(255,193,207,0.72))] px-4 py-4 shadow-[var(--shadow-soft)]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/65">
            WordUp Desktop
          </p>
          <h2 className="mt-2 text-2xl font-black">Student Notebook</h2>
          <p className="mt-2 text-sm text-[color:var(--ink)]/72">
            Bản desktop tập trung cho học viên, gọi trực tiếp backend WordUp hiện tại.
          </p>
        </div>

        {mobile ? (
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--line)]/45 bg-white/78 text-[color:var(--ink)] shadow-[var(--shadow-soft)]"
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <nav className="space-y-1">
        {studentNavItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={mobile ? onClose : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-[20px] px-3 py-3 text-sm font-medium text-[color:var(--ink)]/75 hover:bg-[color:var(--paper)]/95 hover:shadow-[var(--shadow-soft)]',
                  isActive &&
                    'bg-[linear-gradient(135deg,rgba(199,227,255,0.82),rgba(255,255,255,0.96))] text-[color:var(--ink)] shadow-[var(--shadow-soft)]',
                )
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto space-y-4">
        <StickyNote tone="green">
          <p className="text-sm font-semibold text-[color:var(--ink)]">Mẹo nhỏ hôm nay</p>
          <p className="mt-2 text-sm leading-6 text-[color:var(--ink)]/75">
            Nếu backend chạy local, hãy kiểm tra đúng `VITE_API_BASE_URL` trước khi đăng nhập.
          </p>
        </StickyNote>

        <HandDrawnButton className="w-full justify-center" onClick={onLogout} variant="secondary">
          <LogOut className="mr-2 h-4 w-4" />
          Đăng xuất
        </HandDrawnButton>
      </div>
    </aside>
  );
}
