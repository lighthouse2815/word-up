import type { ReactNode } from 'react';

import { PaperCard } from './PaperCard';
import { StickyNote } from './StickyNote';

type StudentPageIntroProps = {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  meta?: ReactNode;
};

export function StudentPageIntro({
  eyebrow,
  title,
  description,
  actions,
  meta,
}: StudentPageIntroProps) {
  return (
    <PaperCard className="relative overflow-hidden bg-white/90">
      <div className="absolute -right-10 top-0 h-32 w-32 rounded-full bg-[color:var(--pink)]/30 blur-2xl" />
      <div className="absolute -left-4 bottom-0 h-24 w-24 rounded-full bg-[color:var(--blue)]/20 blur-2xl" />
      <div className="absolute left-8 top-0 h-10 w-28 -rotate-3 rounded-b-[20px] bg-[color:var(--yellow)]/85" />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-4">
          <StickyNote className="inline-flex rotate-0" tone="blue">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/70">
              {eyebrow}
            </span>
          </StickyNote>
          <div className="space-y-3">
            <h1 className="text-3xl font-black leading-tight sm:text-4xl">{title}</h1>
            <p className="max-w-3xl text-sm leading-7 text-[color:var(--ink)]/74">
              {description}
            </p>
          </div>
          {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
        </div>
        {meta ? <div className="shrink-0 self-start lg:pt-2">{meta}</div> : null}
      </div>
    </PaperCard>
  );
}
