import { CheckCircle2, CircleDashed } from 'lucide-react';

import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { ProgressBar } from '../../components/common/ProgressBar';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import { useGetLearningHistoryQuery } from '../../features/learning/learningApi';
import {
  useGetProgressCalendarQuery,
  useGetProgressOverviewQuery,
} from '../../features/progress/progressApi';
import { getApiErrorMessage } from '../../utils/api-error';
import { formatFullDate, toDateParam, toLocalDateKey } from '../../utils/date';

export function StudyPlanPage() {
  const today = new Date();
  const historyStart = new Date(today);
  historyStart.setDate(today.getDate() - 13);

  const {
    data: overview,
    error: overviewError,
    isLoading: isOverviewLoading,
    refetch: refetchOverview,
  } = useGetProgressOverviewQuery();
  const {
    data: calendarEntries = [],
    error: calendarError,
    isLoading: isCalendarLoading,
  } = useGetProgressCalendarQuery({
    from: toDateParam(historyStart),
    to: toDateParam(today),
  });
  const {
    data: learningHistory = [],
    error: historyError,
    isLoading: isHistoryLoading,
  } = useGetLearningHistoryQuery({
    from: toDateParam(historyStart),
    to: toDateParam(today),
  });

  const todayEntry =
    calendarEntries.find((entry) => toLocalDateKey(entry.date) === toLocalDateKey(today)) ??
    null;
  const checklist = [
    {
      label: 'Học từ mới',
      done: (todayEntry?.newWordsLearned ?? 0) > 0,
      detail: `${todayEntry?.newWordsLearned ?? 0} từ mới`,
    },
    {
      label: 'Ôn tập',
      done: (todayEntry?.wordsReviewed ?? 0) > 0,
      detail: `${todayEntry?.wordsReviewed ?? 0} từ đã ôn`,
    },
    {
      label: 'Làm quiz',
      done: (todayEntry?.quizzesDone ?? 0) > 0,
      detail: `${todayEntry?.quizzesDone ?? 0} lượt quiz`,
    },
    {
      label: 'Chơi game',
      done: (todayEntry?.gamesPlayed ?? 0) > 0,
      detail: `${todayEntry?.gamesPlayed ?? 0} lượt game`,
    },
  ];

  if (isOverviewLoading && isCalendarLoading && isHistoryLoading) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang dựng kế hoạch học từ dữ liệu tiến độ..." />
      </PaperCard>
    );
  }

  if (overviewError && !overview) {
    return (
      <ErrorState
        title="Không tải được kế hoạch học"
        description={getApiErrorMessage(
          overviewError,
          'Không thể lấy dữ liệu progress overview.',
        )}
        actionLabel="Thử lại"
        onAction={() => {
          void refetchOverview();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Study Plan"
        title="Kế hoạch học hôm nay được ghép từ dữ liệu tiến độ thật"
        description="MVP này không dùng StudyPlan API riêng. Nó tổng hợp từ progress overview, calendar và learning history để hiển thị mục tiêu ngày, checklist và lịch học gần đây."
        meta={
          <StickyNote className="rotate-0" tone="green">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Tiến độ hôm nay
            </p>
            <p className="mt-2 text-3xl font-black">{overview?.todayGoalProgress ?? 0}%</p>
          </StickyNote>
        }
      />

      {(calendarError || historyError) && !todayEntry && learningHistory.length === 0 ? (
        <ErrorState
          title="Thiếu dữ liệu phụ cho study plan"
          description={getApiErrorMessage(
            calendarError ?? historyError,
            'Một số API phụ chưa trả dữ liệu cho kế hoạch học.',
          )}
        />
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <PaperCard className="space-y-5 bg-white/92">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                  Mục tiêu ngày
                </p>
                <h2 className="mt-2 text-3xl font-black">
                  {overview?.todayGoalProgress
                    ? `Bạn đã đi được ${overview.todayGoalProgress}% mục tiêu hôm nay`
                    : 'Bắt đầu phiên học đầu tiên của hôm nay'}
                </h2>
              </div>
              <StickyNote className="rotate-0" tone="yellow">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
                  Goal progress
                </p>
                <p className="mt-2 text-2xl font-black">{overview?.todayGoalProgress ?? 0}%</p>
              </StickyNote>
            </div>
            <ProgressBar className="h-4" value={overview?.todayGoalProgress ?? 0} />
            <p className="text-sm leading-7 text-[color:var(--ink)]/72">
              Từ overview hiện tại bạn đã hoàn thành{' '}
              {overview?.todayGoalProgress ?? 0}% mục tiêu học trong ngày.
            </p>
          </PaperCard>

          <PaperCard className="space-y-5 bg-white/92">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                Checklist hôm nay
              </p>
              <h2 className="mt-2 text-2xl font-black">Những việc nhỏ cần hoàn tất</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {checklist.map((item) => (
                <div
                  key={item.label}
                  className="flex items-start gap-3 rounded-[24px] border border-[color:var(--line)]/20 bg-[color:var(--paper)]/78 px-4 py-4"
                >
                  {item.done ? (
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-500" />
                  ) : (
                    <CircleDashed className="mt-1 h-5 w-5 shrink-0 text-[color:var(--ink)]/46" />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-[color:var(--ink)]">{item.label}</p>
                    <p className="mt-1 text-sm leading-7 text-[color:var(--ink)]/72">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </PaperCard>
        </div>

        <div className="space-y-6">
          <PaperCard className="space-y-5 bg-white/90">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                Lịch học gần đây
              </p>
              <h2 className="mt-2 text-2xl font-black">Các phiên học mới nhất</h2>
            </div>
            {learningHistory.length > 0 ? (
              <div className="space-y-3">
                {learningHistory.slice(0, 6).map((entry) => (
                  <div
                    key={entry.date}
                    className="rounded-[22px] bg-[color:var(--paper)]/78 px-4 py-4"
                  >
                    <p className="text-sm font-semibold text-[color:var(--ink)]">
                      {formatFullDate(entry.date)}
                    </p>
                    <p className="mt-1 text-sm leading-7 text-[color:var(--ink)]/72">
                      {entry.newWordsLearned} từ mới, {entry.wordsReviewed} từ ôn,{' '}
                      {entry.quizzesDone} quiz, {entry.gamesPlayed} game, +{entry.xpEarned} XP
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Chưa có lịch sử học"
                description="Khi người dùng bắt đầu học, các phiên gần đây sẽ được hiển thị ở đây."
              />
            )}
          </PaperCard>
        </div>
      </div>
    </div>
  );
}
