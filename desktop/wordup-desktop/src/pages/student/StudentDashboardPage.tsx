import { useEffect, useState } from 'react';
import { Compass, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

import { useAppSelector } from '../../app/hooks';
import { FavoriteWordsCard } from '../../components/dashboard/FavoriteWordsCard';
import { MatchingGamePreview } from '../../components/dashboard/MatchingGamePreview';
import { QuickStatsCard } from '../../components/dashboard/QuickStatsCard';
import { StudyCalendarCard } from '../../components/dashboard/StudyCalendarCard';
import { StudyGoalCard } from '../../components/dashboard/StudyGoalCard';
import { StudyTipCard } from '../../components/dashboard/StudyTipCard';
import { TodayWordCard } from '../../components/dashboard/TodayWordCard';
import { TopicPreviewCard } from '../../components/dashboard/TopicPreviewCard';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { StickyNote } from '../../components/common/StickyNote';
import {
  useAddFavoriteMutation,
  useGetFavoritesQuery,
} from '../../features/favorites/favoritesApi';
import { useGetMatchingGamesQuery } from '../../features/games/gamesApi';
import {
  useGetTodayLearningQuery,
  useSubmitLearningMutation,
} from '../../features/learning/learningApi';
import {
  useGetProgressCalendarQuery,
  useGetProgressOverviewQuery,
} from '../../features/progress/progressApi';
import { useGetTopicsQuery } from '../../features/topics/topicsApi';
import { getApiErrorMessage } from '../../utils/api-error';

function toDateParam(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toLocalDateKey(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return toDateParam(date);
}

export function StudentDashboardPage() {
  const user = useAppSelector((state) => state.auth.user);
  const [dismissedWordIds, setDismissedWordIds] = useState<string[]>([]);
  const [sessionHandledCount, setSessionHandledCount] = useState(0);

  const {
    data: todayLearning,
    error: todayLearningError,
    isLoading: isTodayLearningLoading,
  } = useGetTodayLearningQuery();
  const [submitLearning, { isLoading: isSubmittingLearning }] =
    useSubmitLearningMutation();

  const {
    data: overview,
    error: overviewError,
    isLoading: isOverviewLoading,
  } = useGetProgressOverviewQuery();

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const {
    data: calendarEntries = [],
    error: calendarError,
    isLoading: isCalendarLoading,
  } = useGetProgressCalendarQuery({
    from: toDateParam(monthStart),
    to: toDateParam(monthEnd),
  });

  const {
    data: topics = [],
    error: topicsError,
    isLoading: isTopicsLoading,
  } = useGetTopicsQuery();

  const {
    data: favorites = [],
    error: favoritesError,
    isLoading: isFavoritesLoading,
  } = useGetFavoritesQuery();
  const [addFavorite, { isLoading: isSavingFavorite }] = useAddFavoriteMutation();

  const {
    data: matchingGames,
    error: matchingGamesError,
    isLoading: isMatchingGamesLoading,
  } = useGetMatchingGamesQuery({ limit: 1 });

  useEffect(() => {
    const activeIds = new Set(todayLearning?.items.map((item) => item.id) ?? []);
    setDismissedWordIds((previous) => previous.filter((id) => activeIds.has(id)));
  }, [todayLearning]);

  const visibleItems =
    todayLearning?.items.filter((item) => !dismissedWordIds.includes(item.id)) ?? [];
  const currentWord = visibleItems[0] ?? null;
  const currentWordId = currentWord?.id ?? null;

  const todayKey = toLocalDateKey(now);
  const todayEntry =
    calendarEntries.find((entry) => toLocalDateKey(entry.date) === todayKey) ?? null;

  const dailyGoal = todayLearning?.dailyGoal ?? user?.dailyGoal ?? 0;
  const learnedToday =
    todayEntry?.newWordsLearned ??
    (dailyGoal > 0
      ? Math.round(((overview?.todayGoalProgress ?? 0) * dailyGoal) / 100)
      : 0);
  const progressPercentage =
    overview?.todayGoalProgress ??
    (dailyGoal > 0 ? (learnedToday / dailyGoal) * 100 : 0);
  const totalTodayWords = todayLearning?.total ?? 0;
  const remainingSessionWords = Math.max(totalTodayWords - sessionHandledCount, 0);
  const isCurrentWordFavorite = Boolean(
    currentWordId && favorites.some((favorite) => favorite.vocabularyId === currentWordId),
  );
  const featuredTopics = topics.slice(0, 6);
  const favoritePreview = favorites.slice(0, 4);
  const matchingGame = matchingGames?.items[0] ?? null;

  async function handleSubmitWord(
    status: 'LEARNING' | 'REMEMBERED' | 'DIFFICULT',
    isCorrect: boolean,
  ): Promise<void> {
    if (!currentWord) {
      return;
    }

    try {
      await submitLearning({
        vocabularyId: currentWord.id,
        status,
        isCorrect,
      }).unwrap();

      setDismissedWordIds((previous) =>
        previous.includes(currentWord.id)
          ? previous
          : [...previous, currentWord.id],
      );
      setSessionHandledCount((previous) => previous + 1);

      const successMessage =
        status === 'REMEMBERED'
          ? 'Đã đánh dấu từ này là đã biết.'
          : status === 'DIFFICULT'
            ? 'Đã đánh dấu từ này là khó để ôn lại sớm hơn.'
            : 'Đã lưu trạng thái chưa nhớ cho từ này.';

      toast.success(successMessage);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật trạng thái học.'));
    }
  }

  async function handleAddFavorite(): Promise<void> {
    if (!currentWord || isCurrentWordFavorite) {
      return;
    }

    try {
      await addFavorite(currentWord.id).unwrap();
      toast.success('Đã lưu từ vào danh sách yêu thích.');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể lưu yêu thích lúc này.'));
    }
  }

  return (
    <div className="space-y-6">
      <StudyGoalCard
        currentStreak={overview?.currentStreak ?? user?.currentStreak ?? 0}
        dailyGoal={dailyGoal}
        fullName={user?.fullName ?? 'bạn'}
        learnedToday={learnedToday}
        progressPercentage={progressPercentage}
        totalXp={overview?.totalXp ?? user?.totalXp ?? 0}
      />

      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <TodayWordCard
            errorMessage={
              todayLearningError
                ? getApiErrorMessage(
                    todayLearningError,
                    'Không thể tải từ vựng hôm nay.',
                  )
                : null
            }
            isFavorite={isCurrentWordFavorite}
            isLoading={isTodayLearningLoading}
            isSavingFavorite={isSavingFavorite}
            isSubmitting={isSubmittingLearning}
            onDifficult={() => {
              void handleSubmitWord('DIFFICULT', false);
            }}
            onFavorite={() => {
              void handleAddFavorite();
            }}
            onLearning={() => {
              void handleSubmitWord('LEARNING', false);
            }}
            onRemembered={() => {
              void handleSubmitWord('REMEMBERED', true);
            }}
            remainingWords={remainingSessionWords}
            totalWords={totalTodayWords}
            vocabulary={currentWord}
          />

          <PaperCard className="space-y-5 bg-white/90">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <StickyNote className="inline-flex rotate-0" tone="yellow">
                  <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
                    Chủ đề phổ biến
                  </span>
                </StickyNote>
                <div>
                  <h2 className="text-3xl font-black">Mở rộng vốn từ theo chủ đề</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-7 text-[color:var(--ink)]/72">
                    Chọn nhanh vài nhóm từ đang hoạt động để tiếp tục học sâu hơn.
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full bg-[color:var(--paper-alt)]/80 px-4 py-2 text-sm font-semibold text-[color:var(--ink)]">
                <Compass className="h-4 w-4" />
                {topics.length} chủ đề
              </div>
            </div>

            {isTopicsLoading ? (
              <LoadingState label="Đang tải chủ đề..." />
            ) : topicsError ? (
              <div className="rounded-[22px] border border-[color:var(--line)]/22 bg-[color:var(--pink)]/28 px-4 py-3 text-sm text-[color:var(--ink)]/72">
                {getApiErrorMessage(topicsError, 'Không thể tải danh sách chủ đề.')}
              </div>
            ) : featuredTopics.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-[color:var(--line)]/28 bg-[color:var(--paper)]/74 px-6 py-10 text-center text-sm text-[color:var(--ink)]/72">
                Hiện chưa có chủ đề nổi bật để hiển thị.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {featuredTopics.map((topic) => (
                  <TopicPreviewCard key={topic.id} topic={topic} />
                ))}
              </div>
            )}
          </PaperCard>

          <MatchingGamePreview
            errorMessage={
              matchingGamesError
                ? getApiErrorMessage(
                    matchingGamesError,
                    'Không thể tải preview trò chơi ghép đôi.',
                  )
                : null
            }
            game={matchingGame}
            isLoading={isMatchingGamesLoading}
          />

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
            <FavoriteWordsCard
              errorMessage={
                favoritesError
                  ? getApiErrorMessage(
                      favoritesError,
                      'Không thể tải danh sách yêu thích.',
                    )
                  : null
              }
              favorites={favoritePreview}
              isLoading={isFavoritesLoading}
            />
            <StudyTipCard />
          </div>
        </div>

        <div className="space-y-6">
          <StudyCalendarCard
            calendarEntries={calendarEntries}
            dailyGoal={dailyGoal}
            errorMessage={
              calendarError
                ? getApiErrorMessage(
                    calendarError,
                    'Không thể tải kế hoạch học theo ngày.',
                  )
                : null
            }
            isLoading={isCalendarLoading}
            learnedToday={learnedToday}
            todayEntry={todayEntry}
          />

          <QuickStatsCard
            errorMessage={
              overviewError
                ? getApiErrorMessage(
                    overviewError,
                    'Không thể tải thống kê tiến độ.',
                  )
                : null
            }
            isLoading={isOverviewLoading}
            overview={overview ?? null}
          />

          <PaperCard className="space-y-4 bg-[color:var(--green)]/34">
            <div className="flex items-center gap-3">
              <div className="rounded-[20px] bg-white/76 p-3">
                <TrendingUp className="h-5 w-5 text-[color:var(--ink)]" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                  Nhịp học
                </p>
                <h2 className="text-xl font-black">Giữ đều mỗi ngày</h2>
              </div>
            </div>
            <p className="text-sm leading-7 text-[color:var(--ink)]/74">
              Dashboard này ưu tiên học nhanh, phản hồi nhanh, và đưa bạn sang
              nội dung tiếp theo ngay sau mỗi lần submit.
            </p>
          </PaperCard>
        </div>
      </div>
    </div>
  );
}
