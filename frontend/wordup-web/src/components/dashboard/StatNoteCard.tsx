import { type ReactNode } from 'react';

import { cn } from '../../utils/cn';

export type StatNoteCardProps = {
  icon?: ReactNode;
  value: string | number;
  label: string;
  variant?: 'green' | 'blue' | 'yellow' | 'pink';
  size?: 'default' | 'compact';
  backgroundSrc?: string;
  className?: string;
};

const variantClasses: Record<NonNullable<StatNoteCardProps['variant']>, string> = {
  green:
    'border-[#9edca8] bg-[linear-gradient(180deg,rgba(215,244,220,0.98)_0%,rgba(198,235,202,0.88)_100%)]',
  blue:
    'border-[#9fcbff] bg-[linear-gradient(180deg,rgba(217,235,255,0.98)_0%,rgba(199,227,255,0.88)_100%)]',
  yellow:
    'border-[#f0c96a] bg-[linear-gradient(180deg,rgba(255,245,196,0.98)_0%,rgba(255,232,154,0.88)_100%)]',
  pink:
    'border-[#ffb7c8] bg-[linear-gradient(180deg,rgba(255,225,232,0.98)_0%,rgba(255,193,207,0.88)_100%)]',
};

const tapeClasses: Record<NonNullable<StatNoteCardProps['variant']>, string> = {
  green: 'bg-[#9edca8]/86',
  blue: 'bg-[#ffb7c8]/86',
  yellow: 'bg-[#f0c96a]/86',
  pink: 'bg-[#9fcbff]/86',
};

export function StatNoteCard({
  icon,
  value,
  label,
  variant = 'yellow',
  size = 'default',
  backgroundSrc,
  className,
}: StatNoteCardProps) {
  const isCompact = size === 'compact';
  const hasStickerBackground = Boolean(backgroundSrc);

  return (
    <div
      className={cn(
        'relative isolate w-full max-w-[220px] drop-shadow-[0_18px_28px_rgba(24,52,91,0.12)]',
        isCompact ? 'max-w-none' : '',
        className,
      )}
    >
      {backgroundSrc ? (
        <img
          alt=""
          aria-hidden="true"
          className={cn(
            'pointer-events-none h-full w-full select-none object-contain',
            isCompact ? 'aspect-[1.12/1]' : 'aspect-square',
          )}
          src={backgroundSrc}
        />
      ) : (
        <div
          className={cn(
            'relative overflow-hidden rounded-[28px] border-2',
            isCompact ? 'min-h-[132px] p-5' : 'min-h-[188px] p-6',
            variantClasses[variant],
          )}
        >
          <div
            aria-hidden="true"
            className={cn(
              'absolute left-1/2 top-0 h-6 w-20 -translate-x-1/2 rounded-b-[12px]',
              tapeClasses[variant],
            )}
          />
        </div>
      )}

      <div
        className={cn(
          'pointer-events-none absolute inset-0 z-10 flex flex-col text-center',
          hasStickerBackground ? 'text-[#18345B]' : 'text-[color:var(--ink)]',
          backgroundSrc
            ? isCompact
              ? 'justify-end px-5 pb-5 pt-8'
              : 'justify-end px-6 pb-8 pt-12'
            : 'items-center justify-center px-5 py-5',
        )}
      >
        {icon ? (
          <div
            className={cn(
              'mb-3 inline-flex self-center rounded-[18px] border border-white/68 bg-white/74 text-[color:var(--ink)] shadow-[var(--shadow-soft)] backdrop-blur-sm',
              isCompact ? 'p-2.5' : 'p-3',
            )}
          >
            {icon}
          </div>
        ) : null}

        <div className="space-y-1.5">
          <p
            className={cn(
              'font-black leading-none tracking-[-0.04em]',
              isCompact ? 'text-2xl sm:text-[2rem]' : 'text-3xl sm:text-[2.3rem]',
            )}
          >
            {value}
          </p>
          <p
            className={cn(
              hasStickerBackground ? 'font-semibold text-[#4A6482]' : 'font-semibold text-[color:var(--ink-soft)]',
              isCompact ? 'text-xs uppercase tracking-[0.18em]' : 'text-sm',
            )}
          >
            {label}
          </p>
        </div>
      </div>
    </div>
  );
}
