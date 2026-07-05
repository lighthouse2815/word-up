import { cn } from '../../utils/cn';

type ProgressBarProps = {
  value: number;
  className?: string;
};

export function ProgressBar({ value, className }: ProgressBarProps) {
  const safeValue = Math.max(0, Math.min(100, value));

  return (
    <div
      className={cn(
        'h-3 w-full overflow-hidden rounded-full bg-[color:var(--line)]/15',
        className,
      )}
    >
      <div
        className="h-full rounded-full bg-[color:var(--blue)] transition-[width] duration-300"
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}
