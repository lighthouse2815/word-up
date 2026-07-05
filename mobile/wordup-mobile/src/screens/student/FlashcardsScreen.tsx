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
import {
  useGetTodayLearningQuery,
  useSubmitLearningMutation,
} from '../../features/learning/learningApi';
import { speakWord } from '../../services/speech';
import { colors, spacing } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/api-error';

type FeedbackState = {
  tone: 'success' | 'info' | 'error';
  message: string;
};

function getFlashcardFeedbackMessage(status: 'LEARNING' | 'REMEMBERED' | 'DIFFICULT'): string {
  if (status === 'REMEMBERED') {
    return 'Da danh dau the nay la nho.';
  }

  if (status === 'DIFFICULT') {
    return 'Da danh dau the nay la kho.';
  }

  return 'Da luu the nay vao nhom can hoc them.';
}

export function FlashcardsScreen() {
  const [handledIds, setHandledIds] = useState<string[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionHandledCount, setSessionHandledCount] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const {
    data: todayLearning,
    error,
    isLoading,
    refetch,
  } = useGetTodayLearningQuery();
  const [submitLearning, { isLoading: isSubmitting }] = useSubmitLearningMutation();

  useEffect(() => {
    const activeIds = new Set(todayLearning?.items.map((item) => item.id) ?? []);
    setHandledIds((previous) => previous.filter((itemId) => activeIds.has(itemId)));
  }, [todayLearning]);

  useEffect(() => {
    if (todayLearning?.items.length && sessionTotal === 0) {
      setSessionTotal(todayLearning.items.length);
    }
  }, [sessionTotal, todayLearning]);

  const visibleCards =
    todayLearning?.items.filter((item) => !handledIds.includes(item.id)) ?? [];
  const currentCard = visibleCards[0] ?? null;
  const totalCards = sessionTotal || todayLearning?.items.length || 0;
  const currentIndex = currentCard ? Math.min(sessionHandledCount + 1, totalCards) : totalCards;

  useEffect(() => {
    setIsFlipped(false);
  }, [currentCard?.id]);

  async function handlePronounce(): Promise<void> {
    if (!currentCard) {
      return;
    }

    const success = await speakWord(currentCard.word);

    if (!success) {
      setFeedback({
        tone: 'error',
        message: 'Khong the phat am the nay luc nay, nhung bo flashcard van tiep tuc.',
      });
    }
  }

  async function handleSubmit(
    status: 'LEARNING' | 'REMEMBERED' | 'DIFFICULT',
    isCorrect: boolean,
  ): Promise<void> {
    if (!currentCard) {
      return;
    }

    try {
      await submitLearning({
        vocabularyId: currentCard.id,
        status,
        isCorrect,
      }).unwrap();

      setHandledIds((previous) =>
        previous.includes(currentCard.id) ? previous : [...previous, currentCard.id],
      );
      setSessionHandledCount((previous) => previous + 1);
      setIsFlipped(false);
      setFeedback({
        tone: 'success',
        message: getFlashcardFeedbackMessage(status),
      });

      void refetch();
    } catch (submitError) {
      setFeedback({
        tone: 'error',
        message: getApiErrorMessage(submitError, 'Khong the luu ket qua flashcard luc nay.'),
      });
    }
  }

  return (
    <ScreenShell>
      <SectionHeader
        eyebrow="Flashcards"
        title="Bo flashcard hom nay"
        description="Tap de lat the, nghe phat am, va submit ngay ket qua hoc tren mobile."
      />

      {feedback ? <FeedbackBanner message={feedback.message} tone={feedback.tone} /> : null}

      <PaperCard tone="green" style={styles.progressCard}>
        <Text style={styles.progressTitle}>Tien do</Text>
        <Text style={styles.progressValue}>
          {totalCards === 0 ? 0 : currentIndex}/{totalCards}
        </Text>
        <Text style={styles.progressText}>
          {currentCard
            ? 'The hien tai se tu dong chuyen sang the tiep theo sau khi submit.'
            : 'Neu da het the, app se hien complete state ben duoi.'}
        </Text>
      </PaperCard>

      {isLoading && totalCards === 0 ? (
        <PaperCard>
          <LoadingState label="Dang tai bo flashcard hom nay..." />
        </PaperCard>
      ) : error && totalCards === 0 ? (
        <PaperCard tone="pink">
          <ErrorState
            title="Khong tai duoc flashcards"
            description={getApiErrorMessage(error, 'Khong the tai learning/today cho flashcards.')}
          />
        </PaperCard>
      ) : !currentCard && totalCards === 0 ? (
        <PaperCard tone="yellow">
          <EmptyState
            title="Hien chua co flashcard hom nay"
            description="Khi learning/today tra ve du lieu, bo flashcard se hien tai day."
          />
        </PaperCard>
      ) : !currentCard ? (
        <PaperCard tone="yellow">
          <EmptyState
            title="Ban da hoan thanh bo flashcard hom nay!"
            description="Co the quay lai dashboard hoac doi backend tra ve bo the moi."
          />
        </PaperCard>
      ) : (
        <>
          <Pressable
            onPress={() => {
              setIsFlipped((previous) => !previous);
            }}
          >
            <PaperCard tone={isFlipped ? 'pink' : 'blue'} style={styles.flashcard}>
              <Text style={styles.cardFaceLabel}>{isFlipped ? 'Mat sau' : 'Mat truoc'}</Text>
              {!isFlipped ? (
                <View style={styles.faceContent}>
                  <Text style={styles.word}>{currentCard.word}</Text>
                  <Text style={styles.meta}>
                    {currentCard.phonetic ?? '/.../'} · {currentCard.partOfSpeech ?? 'Vocabulary'}
                  </Text>
                  <AppButton
                    disabled={isSubmitting}
                    label="Phat am"
                    onPress={() => {
                      void handlePronounce();
                    }}
                    variant="secondary"
                  />
                  <Text style={styles.hint}>Tap vao card de lat mat sau.</Text>
                </View>
              ) : (
                <View style={styles.faceContent}>
                  <Text style={styles.meaning}>{currentCard.vietnameseMeaning}</Text>
                  {currentCard.englishDefinition ? (
                    <Text style={styles.definition}>{currentCard.englishDefinition}</Text>
                  ) : null}
                  <PaperCard tone="default" style={styles.exampleCard}>
                    <Text style={styles.exampleEnglish}>
                      {currentCard.examples[0]?.exampleEnglish ?? 'Chua co vi du tieng Anh.'}
                    </Text>
                    <Text style={styles.exampleVietnamese}>
                      {currentCard.examples[0]?.exampleVietnamese ?? 'Chua co vi du tieng Viet.'}
                    </Text>
                  </PaperCard>
                </View>
              )}
            </PaperCard>
          </Pressable>

          <View style={styles.actionGrid}>
            <AppButton
              disabled={isSubmitting}
              label={isSubmitting ? 'Dang gui...' : 'Nho'}
              onPress={() => {
                void handleSubmit('REMEMBERED', true);
              }}
            />
            <AppButton
              disabled={isSubmitting}
              label="Chua nho"
              onPress={() => {
                void handleSubmit('LEARNING', false);
              }}
              variant="secondary"
            />
            <AppButton
              disabled={isSubmitting}
              label="Kho"
              onPress={() => {
                void handleSubmit('DIFFICULT', false);
              }}
              variant="outline"
            />
          </View>
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  progressCard: {
    gap: spacing.xs,
  },
  progressTitle: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  progressValue: {
    color: colors.ink,
    fontSize: 30,
    fontWeight: '900',
  },
  progressText: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
  flashcard: {
    minHeight: 420,
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  cardFaceLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  faceContent: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
  },
  word: {
    color: colors.ink,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '900',
    textAlign: 'center',
  },
  meta: {
    color: colors.inkSoft,
    fontSize: 15,
    textAlign: 'center',
    fontWeight: '700',
  },
  hint: {
    color: colors.inkSoft,
    fontSize: 13,
    textAlign: 'center',
  },
  meaning: {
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
  exampleCard: {
    gap: spacing.xs,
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
  actionGrid: {
    gap: spacing.sm,
  },
});
