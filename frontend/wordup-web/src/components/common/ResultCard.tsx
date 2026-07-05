import type { ReactNode } from 'react';
import { Trophy, Zap } from 'lucide-react';

import { PaperCard } from './PaperCard';
import { StickyNote } from './StickyNote';

type ResultCardProps = {
  title: string;
  score: number;
  total: number;
  xpEarned: number;
  details?: ReactNode;
};

export function ResultCard({
  title,
  score,
  total,
  xpEarned,
  details,
}: ResultCardProps) {
  return (
    <PaperCard className="space-y-5 border-[color:var(--line)]/35 bg-white/92">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <StickyNote className="inline-flex rotate-0" tone="yellow">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
              Kết quả
            </span>
          </StickyNote>
          <div>
            <h3 className="text-2xl font-black">{title}</h3>
            <p className="mt-2 text-sm leading-7 text-[color:var(--ink)]/72">
              {score}/{total} câu hoặc cặp ghép chính xác.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:min-w-52">
          <div className="flex items-center gap-3 rounded-[22px] border border-[color:var(--line)]/24 bg-[color:var(--blue)]/24 px-4 py-4 shadow-[var(--shadow-soft)]">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--line)]/20 bg-[color:var(--surface-strong)]">
              <Trophy className="h-5 w-5 text-[color:var(--ink)]" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">
                Điểm
              </p>
              <p className="text-xl font-black">{score}/{total}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-[22px] border border-[color:var(--line)]/24 bg-[color:var(--yellow)]/24 px-4 py-4 shadow-[var(--shadow-soft)]">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--line)]/20 bg-[color:var(--surface-strong)]">
              <Zap className="h-5 w-5 text-[color:var(--ink)]" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">
                XP
              </p>
              <p className="text-xl font-black">+{xpEarned}</p>
            </div>
          </div>
        </div>
      </div>
      {details ? <div>{details}</div> : null}
    </PaperCard>
  );
}
