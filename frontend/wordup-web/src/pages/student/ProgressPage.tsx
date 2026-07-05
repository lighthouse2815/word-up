import { PaperCard } from '../../components/common/PaperCard';
import { ProgressBar } from '../../components/common/ProgressBar';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import {
  useGetProgressCalendarQuery,
  useGetProgressOverviewQuery,
  useGetProgressTopicsQuery,
} from '../../features/progress/progressApi';
import { getApiErrorMessage } from '../../utils/api-error';
import { formatShortDate, toDateParam } from '../../utils/date';
import { formatPercent, formatRatioAsPercent } from '../../utils/number';

export function ProgressPage() {
  const today = new Date();
  const rangeStart = new Date(today);
  rangeStart.setDate(today.getDate() - 13);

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
    from: toDateParam(rangeStart),
    to: toDateParam(today),
  });
  const {
    data: topicProgress = [],
    error: topicError,
    isLoading: isTopicLoading,
  } = useGetProgressTopicsQuery();

  if (isOverviewLoading && isCalendarLoading && isTopicLoading) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang tải bảng tiến độ..." />
      </PaperCard>
    );
  }

  if (overviewError && !overview) {
    return (
      <ErrorState
        title="Không tải được tiến độ"
        description={getApiErrorMessage(
          overviewError,
          'Không thể lấy progress overview từ máy chủ.',
        )}
        actionLabel="Thử lại"
        onAction={() => {
          void refetchOverview();
        }}
      />
    );
  }

  const sortedCalendarEntries = [...calendarEntries].sort(
    (first, second) =>
      new Date(first.date).getTime() - new Date(second.date).getTime(),
  );
  const maxXp = Math.max(...sortedCalendarEntries.map((entry) => entry.xpEarned), 1);
  const stats = [
    { label: 'Từ đã học', value: overview?.totalLearnedWords ?? 0, tone: 'yellow' },
    { label: 'Đã nhớ', value: overview?.rememberedWords ?? 0, tone: 'green' },
    { label: 'Từ khó', value: overview?.difficultWords ?? 0, tone: 'pink' },
    { label: 'Yêu thích', value: overview?.favoriteWords ?? 0, tone: 'blue' },
    { label: 'Tổng XP', value: overview?.totalXp ?? 0, tone: 'yellow' },
    {
      label: 'Quiz accuracy',
      value: formatRatioAsPercent(overview?.quizAccuracy, 1),
      tone: 'green',
    },
  ] as const;

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Student Progress"
        title="Nhìn toàn bộ tiến độ học theo thẻ thống kê và nhật ký"
        description="Trang này gọi overview, calendar và topic progress thật từ backend. Chart dùng CSS đơn giản để tránh cài thêm thư viện ở bước hiện tại."
        meta={
          <StickyNote className="rotate-0" tone="blue">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Goal progress
            </p>
            <p className="mt-2 text-3xl font-black">
              {formatPercent(overview?.todayGoalProgress, 1)}
            </p>
          </StickyNote>
        }
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <PaperCard key={stat.label} className="space-y-2 bg-white/92">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              {stat.label}
            </p>
            <p className="text-3xl font-black">{stat.value}</p>
            <div
              className="h-2 rounded-full"
              style={{
                backgroundColor:
                  stat.tone === 'green'
                    ? 'var(--green)'
                    : stat.tone === 'pink'
                      ? 'var(--pink)'
                      : stat.tone === 'blue'
                        ? 'var(--blue)'
                        : 'var(--yellow)',
              }}
            />
          </PaperCard>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <PaperCard className="space-y-5 bg-white/92">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Topic progress
            </p>
            <h2 className="mt-2 text-2xl font-black">Tiến độ theo từng chủ đề</h2>
          </div>

          {topicError ? (
            <ErrorState
              title="Thiếu dữ liệu chủ đề"
              description={getApiErrorMessage(
                topicError,
                'Không thể lấy tiến độ theo chủ đề.',
              )}
            />
          ) : topicProgress.length > 0 ? (
            <div className="space-y-4">
              {topicProgress.map((topic) => (
                <div
                  key={topic.topicId}
                  className="rounded-[24px] bg-[color:var(--paper)]/78 px-4 py-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[color:var(--ink)]">
                        {topic.topicName}
                      </p>
                      <p className="mt-1 text-sm leading-7 text-[color:var(--ink)]/72">
                        {topic.learnedWords}/{topic.totalWords} từ đã học
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[color:var(--ink)]">
                      {formatPercent(topic.percent, 1)}
                    </span>
                  </div>
                  <ProgressBar className="mt-4" value={topic.percent} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Chưa có topic progress"
              description="Khi backend có dữ liệu đã học theo topic, danh sách này sẽ hiện ra."
            />
          )}
        </PaperCard>

        <PaperCard className="space-y-5 bg-white/90">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Calendar / Study logs
            </p>
            <h2 className="mt-2 text-2xl font-black">Nhật ký học 14 ngày gần đây</h2>
          </div>

          {calendarError ? (
            <ErrorState
              title="Thiếu study logs"
              description={getApiErrorMessage(
                calendarError,
                'Không thể lấy progress calendar.',
              )}
            />
          ) : sortedCalendarEntries.length > 0 ? (
            <div className="space-y-4">
              {sortedCalendarEntries.map((entry) => (
                <div key={entry.date} className="space-y-2">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-semibold text-[color:var(--ink)]">
                      {formatShortDate(entry.date)}
                    </span>
                    <span className="text-[color:var(--ink)]/68">+{entry.xpEarned} XP</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-[color:var(--line)]/12">
                    <div
                      className="h-full rounded-full bg-[color:var(--blue)]"
                      style={{ width: `${(entry.xpEarned / maxXp) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm leading-7 text-[color:var(--ink)]/72">
                    {entry.newWordsLearned} từ mới, {entry.wordsReviewed} từ ôn,{' '}
                    {entry.quizzesDone} quiz, {entry.gamesPlayed} game
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Chưa có study logs"
              description="Lịch học sẽ xuất hiện khi user bắt đầu có log học trong hệ thống."
            />
          )}
        </PaperCard>
      </div>
    </div>
  );
}
