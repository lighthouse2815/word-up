import { Menu, Sparkles } from 'lucide-react';

import { useAppSelector } from '../../app/hooks';
import { StickyNote } from '../common/StickyNote';

type StudentHeaderProps = {
  onOpenSidebar: () => void;
};

export function StudentHeader({ onOpenSidebar }: StudentHeaderProps) {
  const user = useAppSelector((state) => state.auth.user);

  return (
    <header className="rounded-[30px] border-2 border-[color:var(--line)]/32 bg-white/82 px-4 py-4 shadow-[var(--shadow-soft)] sm:px-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <button
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[color:var(--line)]/40 bg-[color:var(--paper)] text-[color:var(--ink)] shadow-[var(--shadow-soft)] lg:hidden"
            onClick={onOpenSidebar}
            type="button"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/55">
              WordUp Desktop
            </p>
            <h1 className="mt-1 text-2xl font-black leading-tight sm:text-[2rem]">
              Chào{user?.fullName ? `, ${user.fullName}` : ' bạn'}.
            </h1>
            <p className="mt-1 text-sm text-[color:var(--ink)]/72">
              Hôm nay mình học gọn một chút và giữ nhịp đều trên desktop nhé.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user?.role ? (
            <StickyNote className="rotate-0" tone="blue">
              <div className="flex items-center gap-2 text-sm font-semibold text-[color:var(--ink)]">
                <Sparkles className="h-4 w-4" />
                {user.role}
              </div>
            </StickyNote>
          ) : null}
          {user?.level ? (
            <StickyNote className="rotate-0" tone="pink">
              <p className="text-sm font-semibold text-[color:var(--ink)]">Level {user.level}</p>
            </StickyNote>
          ) : null}
        </div>
      </div>
    </header>
  );
}
