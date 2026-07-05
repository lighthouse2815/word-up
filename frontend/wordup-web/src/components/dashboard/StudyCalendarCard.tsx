import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

import type { StudyLogEntry } from '../../types/responses';
import { LoadingState } from '../common/LoadingState';
import { PaperCard } from '../common/PaperCard';

type StudyCalendarCardProps = {
  calendarEntries: StudyLogEntry[];
  errorMessage?: string | null;
  isLoading: boolean;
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
  errorMessage,
  isLoading,
}: StudyCalendarCardProps) {
  if (isLoading && calendarEntries.length === 0) {
    return (
      <PaperCard className="min-h-[320px] bg-white/94">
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

  return (
    <PaperCard className="space-y-5 bg-white/94 px-6 py-6">
      <div className="flex items-start justify-between gap-4">
        <span className="inline-flex rounded-full bg-[color:var(--green)]/48 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/56">
          Kế hoạch học
        </span>

        <div className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--line)]/12 bg-white text-[color:var(--ink)] shadow-[0_8px_16px_rgba(24,52,91,0.05)]">
          <CalendarDays className="h-4 w-4" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="whitespace-nowrap text-[1.34rem] font-black leading-tight tracking-[-0.03em] text-[color:var(--ink)]">
          tháng {now.getMonth() + 1} năm {now.getFullYear()}
        </h2>

        <div className="flex items-center text-[color:var(--ink)]/44">
          <button
            aria-label="Tháng trước"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-[color:var(--paper-alt)]/72"
            disabled
            type="button"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="mx-1 h-4 w-px bg-[color:var(--line)]/24" />
          <button
            aria-label="Tháng sau"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-[color:var(--paper-alt)]/72"
            disabled
            type="button"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-[22px] border border-[color:var(--line)]/22 bg-[color:var(--pink)]/28 px-4 py-3 text-sm text-[color:var(--ink)]/72">
          {errorMessage}
        </div>
      ) : null}

      <div className="space-y-4">
        <div className="grid grid-cols-7 gap-2 text-center text-[12px] font-medium text-[color:var(--ink)]/54">
          {weekDayLabels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-4 text-center">
          {Array.from({ length: totalCells }, (_, index) => {
            const dayNumber = index - startOffset + 1;
            const isCurrentMonth = dayNumber > 0 && dayNumber <= monthEnd.getDate();

            if (!isCurrentMonth) {
              return <div key={`empty-${index}`} className="h-10" />;
            }

            const cellDate = new Date(now.getFullYear(), now.getMonth(), dayNumber);
            const cellKey = toLocalDateKey(cellDate);
            const entry = entryMap.get(cellKey);
            const isToday = cellKey === todayKey;

            // Keep the compact calendar visually sparse, close to the notebook mockup.
            const hasMilestoneActivity =
              Boolean(entry) &&
              (((entry?.newWordsLearned ?? 0) >= 6) || (entry?.quizzesDone ?? 0) > 0);

            return (
              <div key={cellKey} className="flex items-center justify-center">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[1rem] font-bold text-[color:var(--ink)]"
                  style={{
                    backgroundColor: isToday
                      ? 'rgba(255, 229, 136, 0.96)'
                      : hasMilestoneActivity
                        ? 'rgba(201, 226, 255, 0.96)'
                        : 'transparent',
                  }}
                >
                  {dayNumber}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PaperCard>
  );
}
