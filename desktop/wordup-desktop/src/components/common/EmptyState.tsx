import { Inbox } from 'lucide-react';

import { PaperCard } from './PaperCard';

type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <PaperCard className="flex min-h-56 flex-col items-center justify-center gap-4 border-dashed border-[color:var(--line)]/28 bg-[color:var(--paper)]/78 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-white/85 shadow-[var(--shadow-soft)]">
        <Inbox className="h-8 w-8 text-[color:var(--line)]" />
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-black text-[color:var(--ink)]">{title}</h3>
        <p className="max-w-xl text-sm leading-7 text-[color:var(--ink)]/72">{description}</p>
      </div>
    </PaperCard>
  );
}
