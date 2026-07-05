import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../components/common/AppButton';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FeedbackBanner } from '../../components/common/FeedbackBanner';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { ScreenShell } from '../../components/common/ScreenShell';
import { SectionHeader } from '../../components/common/SectionHeader';
import { StatusState } from '../../components/common/StatusState';
import { useGetDueReviewsQuery, useSubmitReviewMutation } from '../../features/reviews/reviewsApi';
import { speakWord } from '../../services/speech';
import { colors, spacing } from '../../theme/tokens';
import type { SubmitReviewRequest } from '../../types/requests';
import { getApiErrorMessage } from '../../utils/api-error';

type FeedbackState = {
  tone: 'success' | 'info' | 'error';
  message: string;
};

function getReviewFeedbackMessage(
  result: SubmitReviewRequest['result'],
  xpEarned: number,
): string {
  if (result === 'HARD') {
    return `Da danh dau tu nay la kho. +${xpEarned} XP.`;
  }

  if (result === 'GOOD') {
    return `Da luu ket qua tam on. +${xpEarned} XP.`;
  }

  return `Tuyet, da danh dau tu nay la de nho. +${xpEarned} XP.`;
}

export function ReviewScreen() {
  const [handledReviewIds, setHandledReviewIds] = useState<string[]>([]);
  const [sessionReviewedCount, setSessionReviewedCount] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const {
    data,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetDueReviewsQuery({ limit: 20 });
  const [submitReview, { isLoading: isSubmittingReview }] = useSubmitReviewMutation();

  useEffect(() => {
    const activeIds = new Set(data?.items.map((item) => item.id) ?? []);
    setHandledReviewIds((previous) => previous.filter((id) => activeIds.has(id)));
  }, [data]);

  const visibleItems =
    data?.items.filter((item) => !handledReviewIds.includes(item.id)) ?? [];
  const currentItem = visibleItems[0] ?? null;
  const currentExample = currentItem?.examples[0] ?? null;
  const queueSize = sessionReviewedCount + visibleItems.length;
  const currentPosition = currentItem ? sessionReviewedCount + 1 : queueSize;
  const progressPercent =
    queueSize > 0 ? (sessionReviewedCount / queueSize) * 100 : 0;

  async function handlePronounce(): Promise<void> {
    if (!currentItem) {
      return;
    }

    const success = await speakWord(currentItem.word);

    if (!success) {
      setFeedback({
        tone: 'error',
        message: 'Khong the phat am tu nay luc nay, nhung man hinh review van hoat dong binh thuong.',
      });
    }
  }

  async function handleSubmit(result: SubmitReviewRequest['result']): Promise<void> {
    if (!currentItem) {
      return;
    }

    try {
      const response = await submitReview({
        vocabularyId: currentItem.id,
        result,
      }).unwrap();

      setHandledReviewIds((previous) =>
        previous.includes(currentItem.id) ? previous : [...previous, currentItem.id],
      );
      setSessionReviewedCount((previous) => previous + 1);
      setFeedback({
        tone: 'success',
        message: getReviewFeedbackMessage(result, response.xpEarned),
      });

      void refetch();
    } catch (submitError) {
      setFeedback({
        tone: 'error',
        message: getApiErrorMessage(submitError, 'Khong the gui ket qua review luc nay.'),
      });
    }
  }

  return (
    <ScreenShell>
      <SectionHeader
        eyebrow="Review"
        title="Review notebook"
        description="On tung tu trong hang doi local, gui ket qua bang RTK Query, va chuyen tiep sang tu tiep theo."
      />

      {feedback ? <FeedbackBanner message={feedback.message} tone={feedback.tone} /> : null}

      <PaperCard tone="green" style={styles.summaryCard}>
        <Text style={styles.summaryNumber}>{queueSize || data?.total || 0}</Text>
        <Text style={styles.summaryLabel}>Tu den han review</Text>
        {currentItem ? (
          <>
            <Text style={styles.summaryMeta}>Tien do {currentPosition}/{queueSize}</Text>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progressPercent}%`,
                  },
                ]}
              />
            </View>
          </>
        ) : null}
      </PaperCard>

      {isLoading && !data ? (
        <PaperCard>
          <LoadingState label="Dang tai danh sach due review tu GET /reviews/due..." />
        </PaperCard>
      ) : error && !data ? (
        <PaperCard tone="pink" style={styles.stateCard}>
          <ErrorState
            title="Khong tai duoc review list"
            description={getApiErrorMessage(error, 'Khong the tai danh sach review.')}
          />
          <AppButton
            label="Thu lai"
            onPress={() => {
              void refetch();
            }}
            variant="secondary"
          />
        </PaperCard>
      ) : currentItem ? (
        <PaperCard tone="yellow" style={styles.reviewCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.progressPill}>Review {currentPosition}/{queueSize}</Text>
            <Text style={styles.remainingText}>{visibleItems.length} tu con lai</Text>
          </View>

          <Text style={styles.word}>{currentItem.word}</Text>
          <Text style={styles.meta}>
            {currentItem.phonetic ?? 'No phonetic'} | {currentItem.partOfSpeech ?? 'Vocabulary'} |{' '}
            {currentItem.level ?? 'All levels'}
          </Text>
          <Text style={styles.meaning}>{currentItem.vietnameseMeaning}</Text>
          <Text style={styles.definition}>
            {currentItem.englishDefinition || 'No English definition yet.'}
          </Text>

          {currentItem.topic?.name ? (
            <View style={styles.topicBadge}>
              <Text style={styles.topicBadgeText}>Topic: {currentItem.topic.name}</Text>
            </View>
          ) : null}

          <PaperCard tone="default" style={styles.exampleCard}>
            <Text style={styles.exampleLabel}>Example Anh - Viet</Text>
            {currentExample ? (
              <>
                <Text style={styles.exampleEnglish}>{currentExample.exampleEnglish}</Text>
                <Text style={styles.exampleVietnamese}>{currentExample.exampleVietnamese}</Text>
              </>
            ) : (
              <Text style={styles.examplePlaceholder}>Chua co vi du cho tu nay.</Text>
            )}
          </PaperCard>

          <View style={styles.primaryActions}>
            <AppButton
              disabled={isSubmittingReview}
              label="Phat am"
              onPress={() => {
                void handlePronounce();
              }}
              variant="secondary"
            />
          </View>

          <View style={styles.reviewButtons}>
            <AppButton
              disabled={isSubmittingReview || isFetching}
              label={isSubmittingReview ? 'Dang gui...' : 'Kho'}
              onPress={() => {
                void handleSubmit('HARD');
              }}
              variant="outline"
            />
            <AppButton
              disabled={isSubmittingReview || isFetching}
              label="Tam on"
              onPress={() => {
                void handleSubmit('GOOD');
              }}
              variant="secondary"
            />
            <AppButton
              disabled={isSubmittingReview || isFetching}
              label="De"
              onPress={() => {
                void handleSubmit('EASY');
              }}
            />
          </View>
        </PaperCard>
      ) : sessionReviewedCount > 0 ? (
        <PaperCard tone="green">
          <StatusState
            tone="empty"
            title="Ban da on xong"
            description="Ban da on xong cac tu can hoc hom nay!"
          />
        </PaperCard>
      ) : (
        <PaperCard tone="blue">
          <EmptyState
            title="Chua co due words"
            description="Hom nay chua co tu nao can on lai."
          />
        </PaperCard>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  summaryNumber: {
    color: colors.ink,
    fontSize: 36,
    fontWeight: '900',
  },
  summaryLabel: {
    color: colors.inkSoft,
    fontSize: 14,
    fontWeight: '700',
  },
  summaryMeta: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  progressTrack: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderRadius: 999,
    height: 10,
    overflow: 'hidden',
    width: '100%',
  },
  progressFill: {
    backgroundColor: colors.ink,
    borderRadius: 999,
    height: '100%',
  },
  stateCard: {
    gap: spacing.md,
  },
  reviewCard: {
    gap: spacing.md,
  },
  cardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  progressPill: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 999,
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  remainingText: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  word: {
    color: colors.ink,
    fontSize: 32,
    fontWeight: '900',
  },
  meta: {
    color: colors.inkSoft,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 22,
  },
  meaning: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 30,
  },
  definition: {
    color: colors.inkSoft,
    fontSize: 15,
    lineHeight: 24,
  },
  topicBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  topicBadgeText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  exampleCard: {
    gap: spacing.xs,
  },
  exampleLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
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
  examplePlaceholder: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
  primaryActions: {
    gap: spacing.sm,
  },
  reviewButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
