import { BarChart3, GraduationCap, Menu } from 'lucide-react';

import { useAppSelector } from '../../app/hooks';

type StudentHeaderProps = {
  onOpenSidebar: () => void;
};

export function StudentHeader({ onOpenSidebar }: StudentHeaderProps) {
  const user = useAppSelector((state) => state.auth.user);
  const roleLabel = user?.role ?? 'STUDENT';
  const levelLabel = user?.level ?? 'A1';

  return (
    <header className="rounded-[30px] border border-[color:var(--line)]/18 bg-[color:var(--surface-strong)] px-6 py-6 shadow-[0_18px_42px_rgba(24,52,91,0.08)] sm:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <button
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[color:var(--line)]/26 bg-[color:var(--paper)] text-[color:var(--ink)] shadow-[var(--shadow-soft)] lg:hidden"
            onClick={onOpenSidebar}
            type="button"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#7da7eb]">
              Student Workspace
            </p>
            <h1 className="mt-2 text-3xl font-black leading-tight text-[color:var(--ink)] sm:text-[2.6rem]">
              Chào, {user?.fullName ?? 'bạn'}! 👋
            </h1>
            <p className="mt-3 text-base text-[color:var(--ink)]/68">
              Hôm nay mình học gọn một chút và giữ nhịp đều nhé.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
          <div className="inline-flex items-center gap-2 rounded-full bg-[color:var(--blue)]/76 px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-soft)]">
            <GraduationCap className="h-4 w-4" />
            {roleLabel}
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-[color:var(--pink)]/72 px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-soft)]">
            <BarChart3 className="h-4 w-4" />
            Level {levelLabel}
          </div>
        </div>
      </div>
    </header>
  );
}
