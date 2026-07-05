import { ProgressBar } from '../common/ProgressBar';
import { PaperCard } from '../common/PaperCard';

type ProgressGoalCardProps = {
  learnedToday: number;
  progressPercent: number;
  todayTarget: number;
};

export function ProgressGoalCard({
  learnedToday,
  progressPercent,
  todayTarget,
}: ProgressGoalCardProps) {
  const safePercent = Math.max(0, Math.min(100, progressPercent));

  return (
    <PaperCard className="space-y-7 bg-white/94 px-7 py-7">
      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[color:var(--ink)]/48">
          Mục tiêu hôm nay
        </p>
        <h2 className="text-[2.15rem] font-black leading-tight tracking-[-0.03em] text-[color:var(--ink)]">
          Học {todayTarget} từ mới
        </h2>
        <p className="max-w-[15rem] text-[15px] leading-8 text-[color:var(--ink)]/68">
          Bạn đã hoàn thành {learnedToday}/{todayTarget} từ trong danh sách hôm nay.
        </p>
      </div>

      <ProgressBar
        className="h-[0.95rem] bg-[color:var(--line)]/13 shadow-[inset_0_1px_2px_rgba(34,61,106,0.06)]"
        value={safePercent}
      />

      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[color:var(--ink)]/48">
            Tiến độ
          </p>
          <p className="text-[3rem] font-black leading-none tracking-[-0.04em] text-[color:var(--ink)]">
            {safePercent}%
          </p>
        </div>

        <div className="inline-flex h-11 min-w-[11.5rem] items-center justify-center rounded-full border border-[#f1c658] bg-[linear-gradient(180deg,#ffe99e_0%,#ffd86b_100%)] px-5 text-sm font-extrabold text-[color:var(--ink)] shadow-[0_10px_22px_rgba(255,212,102,0.24)]">
          Giữ nhịp đều nhé! 💪
        </div>
      </div>
    </PaperCard>
  );
}
