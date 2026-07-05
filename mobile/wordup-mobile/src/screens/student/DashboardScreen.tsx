import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../components/common/AppButton';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FeedbackBanner } from '../../components/common/FeedbackBanner';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { ScreenShell } from '../../components/common/ScreenShell';
import { SectionHeader } from '../../components/common/SectionHeader';
import { useAppSelector } from '../../app/hooks';
import {
  useAddFavoriteMutation,
  useGetFavoritesQuery,
} from '../../features/favorites/favoritesApi';
import {
  useGetTodayLearningQuery,
  useSubmitLearningMutation,
} from '../../features/learning/learningApi';
import { useGetProgressOverviewQuery } from '../../features/progress/progressApi';
import { useGetTopicsQuery } from '../../features/topics/topicsApi';
import type {
  StudentStackParamList,
  StudentTabParamList,
} from '../../navigation/types';
import { speakWord } from '../../services/speech';
import { colors, spacing } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/api-error';
import { isAlreadyFavoriteMessage, isVocabularyFavorited } from '../../utils/favorites';

type StudentNavigation = NativeStackNavigationProp<StudentStackParamList>;
type TabQuickLinkRoute = Extract<keyof StudentTabParamList, 'TopicsTab' | 'FavoritesTab'>;
type StackQuickLinkRoute =
  | 'Flashcards'
  | 'Progress'
  | 'Quizzes'
  | 'MatchingGame'
  | 'Achievements'
  | 'AiAssistant';
type QuickLink =
  | {
      label: string;
      route: TabQuickLinkRoute;
      kind: 'tab';
      icon: keyof typeof MaterialCommunityIcons.glyphMap;
    }
  | {
      label: string;
      route: StackQuickLinkRoute;
      kind: 'stack';
      icon: keyof typeof MaterialCommunityIcons.glyphMap;
    };
type FeedbackState = {
  tone: 'success' | 'info' | 'error';
  message: string;
};
type LearningDecision = {
  status: 'LEARNING' | 'REMEMBERED' | 'DIFFICULT';
  isCorrect: boolean;
};

const quickLinks: QuickLink[] = [
  { label: 'Flashcards', route: 'Flashcards', kind: 'stack', icon: 'cards-outline' },
  { label: 'Topics', route: 'TopicsTab', kind: 'tab', icon: 'book-open-page-variant-outline' },
  { label: 'Favorites', route: 'FavoritesTab', kind: 'tab', icon: 'heart-outline' },
  { label: 'Progress', route: 'Progress', kind: 'stack', icon: 'chart-line' },
  { label: 'Quizzes', route: 'Quizzes', kind: 'stack', icon: 'clipboard-text-outline' },
  { label: 'Matching', route: 'MatchingGame', kind: 'stack', icon: 'shape-outline' },
  { label: 'Badges', route: 'Achievements', kind: 'stack', icon: 'sticker-check-outline' },
  { label: 'AI', route: 'AiAssistant', kind: 'stack', icon: 'robot-excited-outline' },
];

function getLearningFeedbackMessage(status: LearningDecision['status']): string {
  if (status === 'REMEMBERED') {
    return 'Da danh dau tu nay la da biet.';
  }

  if (status === 'DIFFICULT') {
    return 'Da danh dau tu nay la kho de on lai som hon.';
  }

  return 'Da luu trang thai chua nho cho tu nay.';
}

export function DashboardScreen() {
  const navigation = useNavigation<StudentNavigation>();
  const user = useAppSelector((state) => state.auth.user);
  const [handledWordIds, setHandledWordIds] = useState<string[]>([]);
  const [sessionHandledCount, setSessionHandledCount] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const {
    data: todayLearning,
    error: todayLearningError,
    isLoading: isTodayLearningLoading,
    refetch: refetchTodayLearning,
  } = useGetTodayLearningQuery();
  const [submitLearning, { isLoading: isSubmittingLearning }] =
    useSubmitLearningMutation();

  const {
    data: overview,
    error: overviewError,
    isLoading: isOverviewLoading,
    refetch: refetchOverview,
  } = useGetProgressOverviewQuery();

  const {
    data: topics = [],
    error: topicsError,
    isLoading: isTopicsLoading,
  } = useGetTopicsQuery();

  const {
    data: favorites = [],
    error: favoritesError,
    isLoading: isFavoritesLoading,
    refetch: refetchFavorites,
  } = useGetFavoritesQuery();
  const [addFavorite, { isLoading: isSavingFavorite }] = useAddFavoriteMutation();

  useEffect(() => {
    const activeIds = new Set(todayLearning?.items.map((item) => item.id) ?? []);
    setHandledWordIds((previous) => previous.filter((id) => activeIds.has(id)));
  }, [todayLearning]);

  const visibleItems =
    todayLearning?.items.filter((item) => !handledWordIds.includes(item.id)) ?? [];
  const currentWord = visibleItems[0] ?? null;
  const isCurrentWordFavorite = isVocabularyFavorited(favorites, currentWord?.id);
  const dailyGoal = todayLearning?.dailyGoal ?? user?.dailyGoal ?? 0;
  const todayGoalProgress = overview?.todayGoalProgress ?? 0;
  const remainingWords = Math.max((todayLearning?.total ?? visibleItems.length) - sessionHandledCount, 0);
  const featuredTopics = topics.slice(0, 4);

  async function handlePronounce(): Promise<void> {
    if (!currentWord) {
      return;
    }

    const success = await speakWord(currentWord.word);

    if (!success) {
      setFeedback({
        tone: 'error',
        message: 'Khong the phat am tu nay luc nay, nhung app van tiep tuc hoat dong binh thuong.',
      });
    }
  }

  async function handleLearningAction(decision: LearningDecision): Promise<void> {
    if (!currentWord) {
      return;
    }

    try {
      await submitLearning({
        vocabularyId: currentWord.id,
        status: decision.status,
        isCorrect: decision.isCorrect,
      }).unwrap();

      setHandledWordIds((previous) =>
        previous.includes(currentWord.id) ? previous : [...previous, currentWord.id],
      );
      setSessionHandledCount((previous) => previous + 1);
      setFeedback({
        tone: 'success',
        message: getLearningFeedbackMessage(decision.status),
      });

      void refetchTodayLearning();
      void refetchOverview();
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: getApiErrorMessage(error, 'Khong the cap nhat trang thai hoc luc nay.'),
      });
    }
  }

  async function handleAddFavorite(): Promise<void> {
    if (!currentWord) {
      return;
    }

    if (isCurrentWordFavorite) {
      setFeedback({
        tone: 'info',
        message: 'Tu nay da co trong danh sach yeu thich.',
      });
      return;
    }

    try {
      await addFavorite(currentWord.id).unwrap();
      setFeedback({
        tone: 'success',
        message: 'Da luu tu vao danh sach yeu thich.',
      });
      void refetchFavorites();
    } catch (error) {
      const message = getApiErrorMessage(error, 'Khong the luu yeu thich luc nay.');

      if (isAlreadyFavoriteMessage(message)) {
        setFeedback({
          tone: 'success',
          message: 'Tu nay da co trong danh sach yeu thich.',
        });
        void refetchFavorites();
        return;
      }

      setFeedback({
        tone: 'error',
        message,
      });
    }
  }

  return (
    <ScreenShell>
      <SectionHeader
        eyebrow="Student dashboard"
        title={`Chao ${user?.fullName ?? 'ban'}!`}
        description="Dashboard mobile dang dung RTK Query va local session queue de hoc ngay tren app."
      />

      <View style={styles.headerMetaRow}>
        {user?.level ? (
          <View style={styles.metaPill}>
            <Text style={styles.metaLabel}>Level</Text>
            <Text style={styles.metaValue}>{user.level}</Text>
          </View>
        ) : null}
        <View style={styles.metaPill}>
          <Text style={styles.metaLabel}>Daily goal</Text>
          <Text style={styles.metaValue}>{dailyGoal}</Text>
        </View>
        <View style={styles.metaPill}>
          <Text style={styles.metaLabel}>Queue</Text>
          <Text style={styles.metaValue}>{remainingWords}</Text>
        </View>
      </View>

      {feedback ? <FeedbackBanner message={feedback.message} tone={feedback.tone} /> : null}

      <PaperCard tone="green" style={styles.goalCard}>
        <Text style={styles.goalTitle}>Muc tieu hom nay</Text>
        <Text style={styles.goalValue}>{dailyGoal} tu</Text>
        <View style={styles.goalStats}>
          <View style={styles.goalStatItem}>
            <Text style={styles.goalStatLabel}>Progress</Text>
            <Text style={styles.goalStatValue}>{todayGoalProgress}%</Text>
          </View>
          <View style={styles.goalStatItem}>
            <Text style={styles.goalStatLabel}>Total XP</Text>
            <Text style={styles.goalStatValue}>{overview?.totalXp ?? user?.totalXp ?? 0}</Text>
          </View>
          <View style={styles.goalStatItem}>
            <Text style={styles.goalStatLabel}>Streak</Text>
            <Text style={styles.goalStatValue}>{overview?.currentStreak ?? user?.currentStreak ?? 0}</Text>
          </View>
        </View>
      </PaperCard>

      <PaperCard tone="yellow" style={styles.wordCard}>
        <SectionHeader
          eyebrow="Tu vung hom nay"
          title={currentWord?.word ?? 'Bo tu hom nay'}
          description="Card hoc trung tam: doc phat am, submit learning, va luu favorite tu cung mot cho."
        />

        {isTodayLearningLoading ? (
          <LoadingState label="Dang tai bo tu vung hom nay..." />
        ) : todayLearningError ? (
          <ErrorState
            title="Khong tai duoc bo tu hom nay"
            description={getApiErrorMessage(todayLearningError, 'Khong the tai learning/today luc nay.')}
          />
        ) : currentWord ? (
          <View style={styles.wordContent}>
            <Text style={styles.wordMeta}>
              {currentWord.phonetic ?? '/.../'} · {currentWord.partOfSpeech ?? 'Vocabulary'}
            </Text>
            <Text style={styles.wordMeaning}>{currentWord.vietnameseMeaning}</Text>
            {currentWord.englishDefinition ? (
              <Text style={styles.definition}>{currentWord.englishDefinition}</Text>
            ) : null}
            <View style={styles.topicRow}>
              <MaterialCommunityIcons color={colors.ink} name="tag-outline" size={18} />
              <Text style={styles.topicText}>{currentWord.topic?.name ?? 'No topic'}</Text>
            </View>
            <PaperCard style={styles.exampleCard} tone="default">
              <Text style={styles.exampleTitle}>Example</Text>
              <Text style={styles.exampleEnglish}>
                {currentWord.examples[0]?.exampleEnglish ?? 'Chua co vi du tieng Anh.'}
              </Text>
              <Text style={styles.exampleVietnamese}>
                {currentWord.examples[0]?.exampleVietnamese ?? 'Chua co vi du tieng Viet.'}
              </Text>
            </PaperCard>
            <View style={styles.buttonGrid}>
              <AppButton
                disabled={isSubmittingLearning || isSavingFavorite}
                label="Phat am"
                onPress={() => {
                  void handlePronounce();
                }}
                variant="secondary"
              />
              <AppButton
                disabled={isSavingFavorite || isSubmittingLearning}
                label={isCurrentWordFavorite ? 'Da luu' : 'Yeu thich'}
                onPress={() => {
                  void handleAddFavorite();
                }}
                variant={isCurrentWordFavorite ? 'outline' : 'primary'}
              />
              <AppButton
                disabled={isSubmittingLearning || isSavingFavorite}
                label={isSubmittingLearning ? 'Dang gui...' : 'Da biet'}
                onPress={() => {
                  void handleLearningAction({
                    status: 'REMEMBERED',
                    isCorrect: true,
                  });
                }}
              />
              <AppButton
                disabled={isSubmittingLearning || isSavingFavorite}
                label="Chua nho"
                onPress={() => {
                  void handleLearningAction({
                    status: 'LEARNING',
                    isCorrect: false,
                  });
                }}
                variant="secondary"
              />
              <AppButton
                disabled={isSubmittingLearning || isSavingFavorite}
                label="Kho"
                onPress={() => {
                  void handleLearningAction({
                    status: 'DIFFICULT',
                    isCorrect: false,
                  });
                }}
                variant="outline"
              />
              <AppButton
                disabled={isSubmittingLearning || isSavingFavorite}
                label="Flashcards"
                onPress={() => {
                  navigation.navigate('Flashcards');
                }}
                variant="ghost"
              />
            </View>
          </View>
        ) : (
          <EmptyState
            title="Hom nay chua co tu moi"
            description="Khi backend tra ve danh sach rong, app se hien empty state nay thay vi mot card loi."
          />
        )}
      </PaperCard>

      <PaperCard tone="blue" style={styles.quickGrid}>
        {quickLinks.map((link) => (
          <Pressable
            key={link.label}
            onPress={() => {
              if (link.kind === 'tab') {
                navigation.navigate('StudentTabs', {
                  screen: link.route,
                });
                return;
              }

              navigation.navigate(link.route);
            }}
            style={styles.quickItem}
          >
            <MaterialCommunityIcons color={colors.ink} name={link.icon} size={24} />
            <Text style={styles.quickLabel}>{link.label}</Text>
          </Pressable>
        ))}
      </PaperCard>

      <PaperCard tone="default" style={styles.metricsCard}>
        {isOverviewLoading ? (
          <LoadingState label="Dang tai progress overview..." />
        ) : overviewError ? (
          <ErrorState
            title="Khong tai duoc progress overview"
            description={getApiErrorMessage(overviewError, 'Khong the tai progress overview.')}
          />
        ) : (
          <View style={styles.metricGrid}>
            <View style={styles.metricItem}>
              <Text style={styles.metricNumber}>{overview?.totalLearnedWords ?? 0}</Text>
              <Text style={styles.metricLabel}>Learned</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricNumber}>{overview?.rememberedWords ?? 0}</Text>
              <Text style={styles.metricLabel}>Remembered</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricNumber}>{overview?.difficultWords ?? 0}</Text>
              <Text style={styles.metricLabel}>Difficult</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricNumber}>{favorites.length}</Text>
              <Text style={styles.metricLabel}>Favorites</Text>
            </View>
          </View>
        )}
      </PaperCard>

      <PaperCard tone="pink" style={styles.topicsCard}>
        <SectionHeader
          eyebrow="Topics"
          title="Chu de goi y"
          description="Danh sach nay doc tu GET /topics va giu giao dien mobile-first don gian."
        />
        {isTopicsLoading ? (
          <LoadingState label="Dang tai topics..." />
        ) : topicsError ? (
          <ErrorState
            title="Khong tai duoc topics"
            description={getApiErrorMessage(topicsError, 'Khong the tai topics luc nay.')}
          />
        ) : featuredTopics.length > 0 ? (
          <View style={styles.topicList}>
            {featuredTopics.map((topic) => (
              <View key={topic.id} style={styles.topicChip}>
                <Text style={styles.topicChipName}>{topic.name}</Text>
                {topic.level ? <Text style={styles.topicChipLevel}>{topic.level}</Text> : null}
              </View>
            ))}
          </View>
        ) : (
          <EmptyState
            title="Chua co topic goi y"
            description="Backend hien chua tra ve topic active de hien thi o dashboard."
          />
        )}
      </PaperCard>

      <PaperCard tone="default">
        {isFavoritesLoading ? (
          <LoadingState label="Dang tai favorites..." />
        ) : favoritesError ? (
          <ErrorState
            title="Khong tai duoc favorites"
            description={getApiErrorMessage(favoritesError, 'Khong the tai favorites luc nay.')}
          />
        ) : (
          <View style={styles.favoriteSummary}>
            <Text style={styles.favoriteSummaryTitle}>Yeu thich hien co</Text>
            <Text style={styles.favoriteSummaryValue}>{favorites.length} tu da luu</Text>
            <Text style={styles.favoriteSummaryText}>
              Nut favorite tren card tu vung se tu dong hien "Da luu" neu tu hien tai da nam trong danh sach nay.
            </Text>
          </View>
        )}
      </PaperCard>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  headerMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaPill: {
    minWidth: 100,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.72)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  metaLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  metaValue: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 2,
  },
  goalCard: {
    gap: spacing.sm,
  },
  goalTitle: {
    color: colors.inkSoft,
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  goalValue: {
    color: colors.ink,
    fontSize: 30,
    fontWeight: '900',
  },
  goalStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  goalStatItem: {
    minWidth: 98,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.68)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  goalStatLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  goalStatValue: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 3,
  },
  wordCard: {
    gap: spacing.md,
  },
  wordContent: {
    gap: spacing.md,
  },
  wordMeta: {
    color: colors.inkSoft,
    fontSize: 15,
    fontWeight: '700',
  },
  wordMeaning: {
    color: colors.ink,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '900',
  },
  definition: {
    color: colors.inkSoft,
    fontSize: 15,
    lineHeight: 24,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  topicText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  exampleCard: {
    gap: spacing.xs,
  },
  exampleTitle: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  exampleEnglish: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  exampleVietnamese: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  quickItem: {
    width: '47%',
    minHeight: 96,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.72)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    justifyContent: 'space-between',
  },
  quickLabel: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  metricsCard: {
    gap: spacing.md,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metricItem: {
    width: '47%',
    borderRadius: 22,
    backgroundColor: 'rgba(184,221,248,0.22)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  metricNumber: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: '900',
  },
  metricLabel: {
    color: colors.inkSoft,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  topicsCard: {
    gap: spacing.md,
  },
  topicList: {
    gap: spacing.sm,
  },
  topicChip: {
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.7)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  topicChipName: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  topicChipLevel: {
    color: colors.inkSoft,
    fontSize: 13,
    marginTop: 4,
  },
  favoriteSummary: {
    gap: spacing.xs,
  },
  favoriteSummaryTitle: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  favoriteSummaryValue: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '900',
  },
  favoriteSummaryText: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
});
