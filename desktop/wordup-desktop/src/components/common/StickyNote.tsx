import { type ReactNode } from 'react';

import { cn } from '../../utils/cn';

type StickyNoteProps = {
  children: ReactNode;
  className?: string;
  tone?: 'yellow' | 'pink' | 'blue' | 'green';
};

const toneClasses: Record<NonNullable<StickyNoteProps['tone']>, string> = {
  yellow: 'bg-[color:var(--yellow)]',
  pink: 'bg-[color:var(--pink)]',
  blue: 'bg-[color:var(--blue)]',
  green: 'bg-[color:var(--green)]',
};

export function StickyNote({
  children,
  className,
  tone = 'yellow',
}: StickyNoteProps) {
  return (
    <div
      className={cn(
        'rotate-[-1.5deg] rounded-[22px] border border-[color:var(--line)]/28 px-4 py-3 shadow-[var(--shadow-note)] transition-transform duration-200 ease-[var(--ease-bounce)] hover:-translate-y-0.5',
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </div>
  );
}
