import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../components/common/AppButton';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { ScreenShell } from '../../components/common/ScreenShell';
import { SectionHeader } from '../../components/common/SectionHeader';
import {
  useGetCalendarQuery,
  useGetOverviewQuery,
  useGetTopicsProgressQuery,
} from '../../features/progress/progressApi';
import { colors, spacing } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/api-error';

function formatFractionPercent(value: number): string {
  return `${(Math.max(value, 0) * 100).toFixed(1)}%`;
}

function formatPercentValue(value: number): string {
  return `${Math.max(value, 0).toFixed(1)}%`;
}

function formatStudyDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function ProgressScreen() {
  const overviewQuery = useGetOverviewQuery();
  const calendarQuery = useGetCalendarQuery();
  const topicsQuery = useGetTopicsProgressQuery();

  const overviewCards = overviewQuery.data
    ? [
        {
          label: 'Learned words',
          value: `${overviewQuery.data.totalLearnedWords}`,
          tone: 'green' as const,
        },
        {
          label: 'Remembered',
          value: `${overviewQuery.data.rememberedWords}`,
          tone: 'blue' as const,
        },
        {
          label: 'Difficult',
          value: `${overviewQuery.data.difficultWords}`,
          tone: 'pink' as const,
        },
        {
          label: 'Favorites',
          value: `${overviewQuery.data.favoriteWords}`,
          tone: 'yellow' as const,
        },
        {
          label: 'Total XP',
          value: `${overviewQuery.data.totalXp}`,
          tone: 'default' as const,
        },
        {
          label: 'Quiz accuracy',
          value: formatFractionPercent(overviewQuery.data.quizAccuracy),
          tone: 'blue' as const,
        },
        {
          label: 'Today goal',
          value: formatPercentValue(overviewQuery.data.todayGoalProgress),
          tone: 'green' as const,
        },
      ]
    : [];
  const recentLogs = calendarQuery.data?.slice(0, 6) ?? [];

  return (
    <ScreenShell>
      <SectionHeader
        eyebrow="Progress"
        title="Progress notebook"
        description="Tong hop overview, topic progress, va study logs gan day tu API mobile that."
      />

      <PaperCard tone="green" style={styles.highlightCard}>
        <Text style={styles.highlightEyebrow}>Study snapshot</Text>
        <Text style={styles.highlightTitle}>
          {overviewQuery.data ? formatFractionPercent(overviewQuery.data.quizAccuracy) : '--'}
        </Text>
        <Text style={styles.highlightDescription}>
          Quiz accuracy duoc backend tra ve dang ty le 0..1, con app format lai thanh phan tram de de doc hon.
        </Text>
      </PaperCard>

      <PaperCard tone="default" style={styles.sectionCard}>
        <SectionHeader
          eyebrow="Overview"
          title="Tong quan hoc tap"
          description="7 chi so chinh cho student tren mobile."
        />

        {overviewQuery.isLoading ? (
          <LoadingState label="Dang tai progress overview..." />
        ) : overviewQuery.error ? (
          <View style={styles.stateBlock}>
            <ErrorState
              title="Khong tai duoc overview"
              description={getApiErrorMessage(
                overviewQuery.error,
                'Khong the tai progress overview luc nay.',
              )}
            />
            <AppButton
              label="Thu lai"
              onPress={() => {
                void overviewQuery.refetch();
              }}
              variant="secondary"
            />
          </View>
        ) : overviewCards.length > 0 ? (
          <View style={styles.metricGrid}>
            {overviewCards.map((card) => (
              <PaperCard key={card.label} style={styles.metricCard} tone={card.tone}>
                <Text style={styles.metricValue}>{card.value}</Text>
                <Text style={styles.metricLabel}>{card.label}</Text>
              </PaperCard>
            ))}
          </View>
        ) : (
          <EmptyState
            title="Chua co overview"
            description="Backend chua tra ve overview cho user nay."
          />
        )}
      </PaperCard>

      <PaperCard tone="pink" style={styles.sectionCard}>
        <SectionHeader
          eyebrow="Topic progress"
          title="Tien do theo chu de"
          description="Hoc duoc bao nhieu tu trong moi topic se hien ro tren thanh notebook nay."
        />

        {topicsQuery.isLoading ? (
          <LoadingState label="Dang tai topic progress..." />
        ) : topicsQuery.error ? (
          <View style={styles.stateBlock}>
            <ErrorState
              title="Khong tai duoc topic progress"
              description={getApiErrorMessage(
                topicsQuery.error,
                'Khong the tai topic progress luc nay.',
              )}
            />
            <AppButton
              label="Thu lai"
              onPress={() => {
                void topicsQuery.refetch();
              }}
              variant="secondary"
            />
          </View>
        ) : topicsQuery.data?.length ? (
          <View style={styles.topicList}>
            {topicsQuery.data.map((topic) => (
              <View key={topic.topicId} style={styles.topicItem}>
                <View style={styles.topicHeader}>
                  <View style={styles.topicHeaderContent}>
                    <Text style={styles.topicName}>{topic.topicName}</Text>
                    <Text style={styles.topicMeta}>
                      {topic.learnedWords}/{topic.totalWords} words
                    </Text>
                  </View>
                  <Text style={styles.topicPercent}>{formatPercentValue(topic.percent)}</Text>
                </View>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.max(0, Math.min(topic.percent, 100))}%`,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        ) : (
          <EmptyState
            title="Chua co topic progress"
            description="Danh sach topic progress dang rong."
          />
        )}
      </PaperCard>

      <PaperCard tone="blue" style={styles.sectionCard}>
        <SectionHeader
          eyebrow="Study logs"
          title="Nhat ky hoc gan day"
          description="Danh sach duoc lay tu GET /progress/calendar va sap xep moi nhat truoc."
        />

        {calendarQuery.isLoading ? (
          <LoadingState label="Dang tai progress calendar..." />
        ) : calendarQuery.error ? (
          <View style={styles.stateBlock}>
            <ErrorState
              title="Khong tai duoc study logs"
              description={getApiErrorMessage(
                calendarQuery.error,
                'Khong the tai progress calendar luc nay.',
              )}
            />
            <AppButton
              label="Thu lai"
              onPress={() => {
                void calendarQuery.refetch();
              }}
              variant="secondary"
            />
          </View>
        ) : recentLogs.length > 0 ? (
          <View style={styles.logsList}>
            {recentLogs.map((log) => (
              <View key={log.id ?? log.date} style={styles.logItem}>
                <View style={styles.logHeader}>
                  <Text style={styles.logDate}>{formatStudyDate(log.date)}</Text>
                  <Text style={styles.logXp}>+{log.xpEarned} XP</Text>
                </View>
                <View style={styles.logStats}>
                  <View style={styles.logStatPill}>
                    <Text style={styles.logStatValue}>{log.newWordsLearned}</Text>
                    <Text style={styles.logStatLabel}>New</Text>
                  </View>
                  <View style={styles.logStatPill}>
                    <Text style={styles.logStatValue}>{log.wordsReviewed}</Text>
                    <Text style={styles.logStatLabel}>Review</Text>
                  </View>
                  <View style={styles.logStatPill}>
                    <Text style={styles.logStatValue}>{log.quizzesDone}</Text>
                    <Text style={styles.logStatLabel}>Quiz</Text>
                  </View>
                  <View style={styles.logStatPill}>
                    <Text style={styles.logStatValue}>{log.gamesPlayed}</Text>
                    <Text style={styles.logStatLabel}>Game</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <EmptyState
            title="Chua co nhat ky hoc"
            description="Hien chua co study log nao duoc tra ve tu progress calendar."
          />
        )}
      </PaperCard>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  highlightCard: {
    gap: spacing.xs,
  },
  highlightEyebrow: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  highlightTitle: {
    color: colors.ink,
    fontSize: 30,
    fontWeight: '900',
  },
  highlightDescription: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
  sectionCard: {
    gap: spacing.md,
  },
  stateBlock: {
    gap: spacing.md,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metricCard: {
    minHeight: 108,
    width: '47%',
    justifyContent: 'space-between',
  },
  metricValue: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '900',
  },
  metricLabel: {
    color: colors.inkSoft,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  topicList: {
    gap: spacing.sm,
  },
  topicItem: {
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.72)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  topicHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  topicHeaderContent: {
    flex: 1,
    gap: spacing.xs,
  },
  topicName: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '800',
  },
  topicMeta: {
    color: colors.inkSoft,
    fontSize: 13,
    fontWeight: '700',
  },
  topicPercent: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '900',
  },
  progressTrack: {
    backgroundColor: 'rgba(183, 139, 94, 0.16)',
    borderRadius: 999,
    height: 10,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: colors.ink,
    borderRadius: 999,
    height: '100%',
  },
  logsList: {
    gap: spacing.sm,
  },
  logItem: {
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.76)',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  logHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  logDate: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  logXp: {
    color: colors.inkSoft,
    fontSize: 13,
    fontWeight: '800',
  },
  logStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  logStatPill: {
    minWidth: 72,
    borderRadius: 18,
    backgroundColor: 'rgba(184,221,248,0.22)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  logStatValue: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  logStatLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
});
