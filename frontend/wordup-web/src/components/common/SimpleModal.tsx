import type { ReactNode } from 'react';
import { X } from 'lucide-react';

import { cn } from '../../utils/cn';
import { HandDrawnButton } from './HandDrawnButton';
import { PaperCard } from './PaperCard';

type SimpleModalProps = {
  bodyClassName?: string;
  children: ReactNode;
  description?: string;
  footer?: ReactNode;
  onClose: () => void;
  open: boolean;
  panelClassName?: string;
  title: string;
};

export function SimpleModal({
  bodyClassName,
  children,
  description,
  footer,
  onClose,
  open,
  panelClassName,
  title,
}: SimpleModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[color:var(--ink)]/30 px-4 py-5 backdrop-blur-[2px] sm:py-6">
      <button
        aria-label="Dong cua so"
        className="absolute inset-0"
        onClick={onClose}
        type="button"
      />
      <PaperCard
        className={cn(
          'relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden border-[color:var(--line)]/42 bg-white/96 p-0 shadow-[0_28px_60px_rgb(29_52_79_/_0.18)]',
          panelClassName,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[color:var(--line)]/18 px-5 py-5 sm:px-6">
          <div className="space-y-2">
            <h3 className="text-2xl font-black">{title}</h3>
            {description ? (
              <p className="text-sm leading-7 text-[color:var(--ink)]/72">{description}</p>
            ) : null}
          </div>
          <HandDrawnButton onClick={onClose} size="icon" variant="secondary">
            <X className="h-4 w-4" />
          </HandDrawnButton>
        </div>
        <div
          className={cn(
            'min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6',
            bodyClassName,
          )}
        >
          {children}
        </div>
        {footer ? (
          <div className="flex flex-wrap justify-end gap-3 border-t border-[color:var(--line)]/18 px-5 py-5 sm:px-6">
            {footer}
          </div>
        ) : null}
      </PaperCard>
    </div>
  );
}
