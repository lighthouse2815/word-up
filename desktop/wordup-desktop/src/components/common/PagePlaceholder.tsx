import type { ReactNode } from 'react';

import { cn } from '../../utils/cn';
import { HandDrawnButton } from './HandDrawnButton';
import { PaperCard } from './PaperCard';
import { StickyNote } from './StickyNote';

type PagePlaceholderProps = {
  title: string;
  description: string;
  eyebrow?: string;
  action?: ReactNode;
  className?: string;
};

export function PagePlaceholder({
  title,
  description,
  eyebrow = 'Setup Placeholder',
  action,
  className,
}: PagePlaceholderProps) {
  return (
    <div className={cn('space-y-6', className)}>
      <StickyNote className="inline-flex" tone="pink">
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/70">
          {eyebrow}
        </span>
      </StickyNote>
      <PaperCard className="space-y-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-black tracking-tight">{title}</h1>
          <p className="max-w-2xl text-sm leading-6 text-[color:var(--ink)]/72">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {action ?? <HandDrawnButton variant="accent">Placeholder Ready</HandDrawnButton>}
        </div>
      </PaperCard>
    </div>
  );
}
