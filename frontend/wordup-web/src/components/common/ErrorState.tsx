import { AlertTriangle } from 'lucide-react';

import { HandDrawnButton } from './HandDrawnButton';
import { PaperCard } from './PaperCard';

type ErrorStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function ErrorState({
  title,
  description,
  actionLabel,
  onAction,
}: ErrorStateProps) {
  return (
    <PaperCard className="flex min-h-60 flex-col items-center justify-center gap-5 overflow-hidden bg-[linear-gradient(180deg,var(--error-panel-start),var(--error-panel-end))] text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-[color:var(--pink)]/55 shadow-[var(--shadow-soft)]">
        <AlertTriangle className="h-7 w-7 text-[color:var(--ink)]" />
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-black">{title}</h3>
        <p className="max-w-xl text-sm leading-7 text-[color:var(--ink)]/72">
          {description}
        </p>
      </div>
      {actionLabel && onAction ? (
        <HandDrawnButton onClick={onAction} variant="secondary">
          {actionLabel}
        </HandDrawnButton>
      ) : null}
    </PaperCard>
  );
}
