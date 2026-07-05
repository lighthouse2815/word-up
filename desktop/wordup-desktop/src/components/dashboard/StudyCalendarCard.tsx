import { CalendarDays, CheckCircle2, CircleDashed } from 'lucide-react';

import type { StudyLogEntry } from '../../types/responses';
import { LoadingState } from '../common/LoadingState';
import { PaperCard } from '../common/PaperCard';
import { StickyNote } from '../common/StickyNote';

type StudyCalendarCardProps = {
  calendarEntries: StudyLogEntry[];
  dailyGoal: number;
  errorMessage?: string | null;
  isLoading: boolean;
  learnedToday: number;
  todayEntry: StudyLogEntry | null;
};

const weekDayLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function toLocalDateKey(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function StudyCalendarCard({
  calendarEntries,
  dailyGoal,
  errorMessage,
  isLoading,
  learnedToday,
  todayEntry,
}: StudyCalendarCardProps) {
  if (isLoading && calendarEntries.length === 0) {
    return (
      <PaperCard className="min-h-[420px]">
        <LoadingState label="Đang tải kế hoạch học..." />
      </PaperCard>
    );
  }

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const startOffset = (monthStart.getDay() + 6) % 7;
  const totalCells = Math.ceil((startOffset + monthEnd.getDate()) / 7) * 7;
  const todayKey = toLocalDateKey(now);

  const entryMap = new Map(
    calendarEntries.map((entry) => [
      toLocalDateKey(entry.date),
      entry,
    ]),
  );

  const checklist = [
    {
      label: 'Học từ mới',
      done: learnedToday > 0,
      detail:
        dailyGoal > 0
          ? `${learnedToday}/${dailyGoal} từ`
          : `${learnedToday} từ`,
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
    <PaperCard className="space-y-6 bg-white/90">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <StickyNote className="inline-flex rotate-0" tone="green">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
              Kế hoạch học
            </span>
          </StickyNote>
          <div>
            <h2 className="text-2xl font-black">
              {now.toLocaleDateString('vi-VN', {
                month: 'long',
                year: 'numeric',
              })}
            </h2>
            <p className="mt-1 text-sm leading-6 text-[color:var(--ink)]/70">
              Theo dõi nhịp học trong tháng và checklist hôm nay.
            </p>
          </div>
        </div>

        <div className="rounded-[24px] bg-[color:var(--paper-alt)]/80 p-3">
          <CalendarDays className="h-6 w-6 text-[color:var(--ink)]" />
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-[22px] border border-[color:var(--line)]/22 bg-[color:var(--pink)]/28 px-4 py-3 text-sm text-[color:var(--ink)]/72">
          {errorMessage}
        </div>
      ) : null}

      <div className="rounded-[28px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/78 p-4">
        <div className="mb-3 grid grid-cols-7 gap-2 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--ink)]/52">
          {weekDayLabels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: totalCells }, (_, index) => {
            const dayNumber = index - startOffset + 1;
            const isCurrentMonth = dayNumber > 0 && dayNumber <= monthEnd.getDate();

            if (!isCurrentMonth) {
              return <div key={`empty-${index}`} className="h-11 rounded-[18px]" />;
            }

            const cellDate = new Date(now.getFullYear(), now.getMonth(), dayNumber);
            const cellKey = toLocalDateKey(cellDate);
            const entry = entryMap.get(cellKey);
            const isActive =
              Boolean(entry) &&
              ((entry?.newWordsLearned ?? 0) > 0 ||
                (entry?.wordsReviewed ?? 0) > 0 ||
                (entry?.quizzesDone ?? 0) > 0 ||
                (entry?.gamesPlayed ?? 0) > 0);
            const isToday = cellKey === todayKey;

            return (
              <div
                key={cellKey}
                className="flex h-11 flex-col items-center justify-center rounded-[18px] border text-sm font-semibold"
                style={{
                  backgroundColor: isToday
                    ? 'rgba(255, 232, 154, 0.85)'
                    : isActive
                      ? 'rgba(199, 227, 255, 0.65)'
                      : 'rgba(255, 255, 255, 0.74)',
                  borderColor: isToday
                    ? 'rgba(201, 165, 122, 0.55)'
                    : 'rgba(201, 165, 122, 0.2)',
                }}
              >
                <span>{dayNumber}</span>
                {isActive ? (
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[color:var(--ink)]/65" />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/55">
          Checklist hôm nay
        </p>
        <div className="grid gap-3">
          {checklist.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 rounded-[22px] border border-[color:var(--line)]/18 bg-white/70 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                {item.done ? (
                  <CheckCircle2 className="h-5 w-5 text-[color:var(--ink)]" />
                ) : (
                  <CircleDashed className="h-5 w-5 text-[color:var(--ink)]/42" />
                )}
                <span className="text-sm font-semibold text-[color:var(--ink)]">
                  {item.label}
                </span>
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--ink)]/55">
                {item.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </PaperCard>
  );
}
