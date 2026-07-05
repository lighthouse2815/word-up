import type { StudyLogEntry } from '../../types/responses';
import { PaperCard } from '../common/PaperCard';

type DailyChecklistCardProps = {
  dailyGoal: number;
  learnedToday: number;
  todayEntry: StudyLogEntry | null;
};

type ChecklistItemProps = {
  detail: string;
  done: boolean;
  label: string;
};

function ChecklistStatusIcon({ done }: { done: boolean }) {
  return (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[color:var(--ink)]/78 bg-white shadow-[0_2px_6px_rgba(24,52,91,0.08)]">
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{
          backgroundColor: done ? 'rgba(32, 57, 103, 1)' : 'rgba(32, 57, 103, 0.28)',
        }}
      />
    </span>
  );
}

function ChecklistItem({ detail, done, label }: ChecklistItemProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-full border border-[color:var(--line)]/18 bg-white px-4 py-4 shadow-[0_8px_18px_rgba(24,52,91,0.035)]">
      <div className="flex items-center gap-3">
        <ChecklistStatusIcon done={done} />
        <span className="text-[1rem] font-semibold text-[color:var(--ink)]">{label}</span>
      </div>

      <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/50">
        {detail}
      </span>
    </div>
  );
}

export function DailyChecklistCard({
  dailyGoal,
  learnedToday,
  todayEntry,
}: DailyChecklistCardProps) {
  const checklist = [
    {
      label: 'Học từ mới',
      done: learnedToday > 0,
      detail: dailyGoal > 0 ? `${learnedToday}/${dailyGoal} từ` : `${learnedToday} từ`,
    },
    {
      label: 'Ôn tập từ',
      done: (todayEntry?.wordsReviewed ?? 0) > 0,
      detail: `${todayEntry?.wordsReviewed ?? 0} từ`,
    },
    {
      label: 'Làm quiz',
      done: (todayEntry?.quizzesDone ?? 0) > 0,
      detail: `${todayEntry?.quizzesDone ?? 0} bài`,
    },
    {
      label: 'Chơi game',
      done: (todayEntry?.gamesPlayed ?? 0) > 0,
      detail: `${todayEntry?.gamesPlayed ?? 0} lượt`,
    },
  ];

  return (
    <PaperCard className="space-y-5 bg-white/94 px-5 py-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[color:var(--ink)]/48">
        Checklist hôm nay
      </p>

      <div className="grid gap-3">
        {checklist.map((item) => (
          <ChecklistItem
            key={item.label}
            detail={item.detail}
            done={item.done}
            label={item.label}
          />
        ))}
      </div>
    </PaperCard>
  );
}
