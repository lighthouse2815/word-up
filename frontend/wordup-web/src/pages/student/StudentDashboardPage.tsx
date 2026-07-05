import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { useAppSelector } from '../../app/hooks';
import { DailyChecklistCard } from '../../components/dashboard/DailyChecklistCard';
import { ProgressGoalCard } from '../../components/dashboard/ProgressGoalCard';
import { StudyCalendarCard } from '../../components/dashboard/StudyCalendarCard';
import { StudyGoalCard } from '../../components/dashboard/StudyGoalCard';
import { TodayWordCard } from '../../components/dashboard/TodayWordCard';
import {
  useAddFavoriteMutation,
  useGetFavoritesQuery,
} from '../../features/favorites/favoritesApi';
import {
  useGetTodayLearningQuery,
  useSubmitLearningMutation,
} from '../../features/learning/learningApi';
import {
  useGetProgressCalendarQuery,
  useGetProgressOverviewQuery,
} from '../../features/progress/progressApi';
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

  const { data: overview } = useGetProgressOverviewQuery();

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

  const { data: favorites = [] } = useGetFavoritesQuery();
  const [addFavorite, { isLoading: isSavingFavorite }] = useAddFavoriteMutation();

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
  const safeDailyGoal = dailyGoal > 0 ? dailyGoal : 8;
  const safeProgressPercent = Math.max(
    0,
    Math.min(100, Math.round(Number.isFinite(progressPercentage) ? progressPercentage : 0)),
  );

  const dashboardStats = {
    streakDays: overview?.currentStreak ?? user?.currentStreak ?? 3,
    totalXp: overview?.totalXp ?? user?.totalXp ?? 225,
    todayLearned: learnedToday,
    todayTarget: safeDailyGoal,
    progressPercent: safeProgressPercent,
  };

  const isCurrentWordFavorite = Boolean(
    currentWordId && favorites.some((favorite) => favorite.vocabularyId === currentWordId),
  );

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
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
      <div className="space-y-6">
        <StudyGoalCard
          currentStreak={dashboardStats.streakDays}
          totalXp={dashboardStats.totalXp}
        />

        <section id="today-word">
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
        </section>
      </div>

      <div className="space-y-6">
        <ProgressGoalCard
          learnedToday={dashboardStats.todayLearned}
          progressPercent={dashboardStats.progressPercent}
          todayTarget={dashboardStats.todayTarget}
        />

        <StudyCalendarCard
          calendarEntries={calendarEntries}
          errorMessage={
            calendarError
              ? getApiErrorMessage(
                  calendarError,
                  'Không thể tải kế hoạch học theo ngày.',
                )
              : null
          }
          isLoading={isCalendarLoading}
        />

        <DailyChecklistCard
          dailyGoal={safeDailyGoal}
          learnedToday={learnedToday}
          todayEntry={todayEntry}
        />
      </div>
    </div>
  );
}
