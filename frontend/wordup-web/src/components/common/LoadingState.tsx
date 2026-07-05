import { LoaderCircle } from 'lucide-react';

type LoadingStateProps = {
  label?: string;
};

export function LoadingState({
  label = 'Đang tải nội dung...',
}: LoadingStateProps) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center gap-4 rounded-[28px] border border-dashed border-[color:var(--line)]/28 bg-white/38 px-6 py-8 text-center text-sm text-[color:var(--ink)]/72">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[color:var(--blue)]/42 shadow-[var(--shadow-soft)]">
        <LoaderCircle className="h-7 w-7 animate-spin text-[color:var(--ink)]" />
      </div>
      <div className="space-y-1">
        <p className="font-semibold text-[color:var(--ink)]">Đang tải dữ liệu</p>
        <p>{label}</p>
      </div>
    </div>
  );
}
