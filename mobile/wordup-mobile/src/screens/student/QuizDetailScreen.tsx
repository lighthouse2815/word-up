import { useEffect, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../components/common/AppButton';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FeedbackBanner } from '../../components/common/FeedbackBanner';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { ScreenShell } from '../../components/common/ScreenShell';
import { SectionHeader } from '../../components/common/SectionHeader';
import { useGetQuizByIdQuery, useSubmitQuizMutation } from '../../features/quizzes/quizzesApi';
import type { StudentStackParamList } from '../../navigation/types';
import type { QuizQuestionPublic, QuizSubmitResult } from '../../types/responses';
import { colors, spacing } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/api-error';

type Props = NativeStackScreenProps<StudentStackParamList, 'QuizDetail'>;
type QuizOptionKey = 'A' | 'B' | 'C' | 'D';
type FeedbackState = {
  tone: 'success' | 'info' | 'error';
  message: string;
};

function getQuestionOptions(question: QuizQuestionPublic): Array<{
  key: QuizOptionKey;
  label: string;
}> {
  return [
    { key: 'A', label: question.optionA },
    { key: 'B', label: question.optionB },
    { key: 'C', label: question.optionC },
    { key: 'D', label: question.optionD },
  ];
}

export function QuizDetailScreen({ navigation, route }: Props) {
  const { quizId } = route.params;
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, QuizOptionKey>>({});
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [result, setResult] = useState<QuizSubmitResult | null>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  const {
    data,
    error,
    isLoading,
    refetch,
  } = useGetQuizByIdQuery(quizId);
  const [submitQuiz, { isLoading: isSubmitting }] = useSubmitQuizMutation();

  useEffect(() => {
    setSelectedAnswers({});
    setResult(null);
    setFeedback(null);
    setStartedAt(Date.now());
  }, [quizId]);

  function handleRetry(): void {
    setSelectedAnswers({});
    setResult(null);
    setFeedback(null);
    setStartedAt(Date.now());
  }

  async function handleSubmit(): Promise<void> {
    if (!data) {
      return;
    }

    if (data.questions.length === 0) {
      setFeedback({
        tone: 'info',
        message: 'Quiz nay hien chua co cau hoi de nop bai.',
      });
      return;
    }

    if (Object.keys(selectedAnswers).length !== data.questions.length) {
      setFeedback({
        tone: 'error',
        message: 'Ban can chon dap an cho tat ca cau hoi truoc khi nop bai.',
      });
      return;
    }

    try {
      const submitResult = await submitQuiz({
        id: quizId,
        body: {
          answers: data.questions.map((question) => ({
            questionId: question.id,
            selectedAnswer: selectedAnswers[question.id],
          })),
          durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
        },
      }).unwrap();

      setResult(submitResult);
      setFeedback({
        tone: 'success',
        message: `Da nop bai thanh cong. Ban nhan ${submitResult.xpEarned} XP.`,
      });
    } catch (submitError) {
      setFeedback({
        tone: 'error',
        message: getApiErrorMessage(submitError, 'Khong the nop bai quiz luc nay.'),
      });
    }
  }

  return (
    <ScreenShell>
      <SectionHeader
        eyebrow="Quiz detail"
        title={data?.title ?? 'Quiz detail'}
        description={
          data?.description ??
          'Chon dap an A/B/C/D cho tung cau hoi, sau do nop bai de xem score va XP.'
        }
      />

      {feedback ? <FeedbackBanner message={feedback.message} tone={feedback.tone} /> : null}

      {isLoading ? (
        <PaperCard>
          <LoadingState label="Dang tai quiz detail tu GET /quizzes/:id..." />
        </PaperCard>
      ) : error ? (
        <PaperCard tone="pink" style={styles.stateCard}>
          <ErrorState
            title="Khong tai duoc quiz"
            description={getApiErrorMessage(error, 'Khong the tai quiz detail luc nay.')}
          />
          <AppButton
            label="Thu lai"
            onPress={() => {
              void refetch();
            }}
            variant="secondary"
          />
        </PaperCard>
      ) : data ? (
        <>
          <PaperCard tone="yellow" style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryTitle}>{data.title}</Text>
              <Text style={styles.summaryBadge}>{data.level ?? 'All levels'}</Text>
            </View>
            <Text style={styles.summaryDescription}>
              {data.description || 'Quiz nay khong co mo ta bo sung.'}
            </Text>
            <View style={styles.badgeRow}>
              <View style={styles.metaBadge}>
                <Text style={styles.metaBadgeText}>
                  {data.topic?.name ?? 'General topic'}
                </Text>
              </View>
              <View style={styles.metaBadge}>
                <Text style={styles.metaBadgeText}>{data.questions.length} cau hoi</Text>
              </View>
            </View>
          </PaperCard>

          {data.questions.length === 0 ? (
            <PaperCard tone="blue">
              <EmptyState
                title="Quiz chua co cau hoi"
                description="Quiz nay hien chua co question nao de bat dau lam bai."
              />
            </PaperCard>
          ) : (
            <View style={styles.questionList}>
              {data.questions.map((question, index) => {
                const selectedOption = selectedAnswers[question.id];

                return (
                  <PaperCard
                    key={question.id}
                    style={styles.questionCard}
                    tone={index % 2 === 0 ? 'blue' : 'default'}
                  >
                    <Text style={styles.questionTitle}>
                      {index + 1}. {question.questionText}
                    </Text>
                    <Text style={styles.questionType}>
                      Type: {question.questionType}
                    </Text>

                    <View style={styles.optionsList}>
                      {getQuestionOptions(question).map((option) => {
                        const isSelected = selectedOption === option.key;

                        return (
                          <Pressable
                            key={option.key}
                            disabled={isSubmitting || Boolean(result)}
                            onPress={() => {
                              setSelectedAnswers((current) => ({
                                ...current,
                                [question.id]: option.key,
                              }));
                            }}
                            style={[
                              styles.optionCard,
                              isSelected ? styles.optionCardSelected : null,
                            ]}
                          >
                            <Text
                              style={[
                                styles.optionKey,
                                isSelected ? styles.optionKeySelected : null,
                              ]}
                            >
                              {option.key}
                            </Text>
                            <Text
                              style={[
                                styles.optionText,
                                isSelected ? styles.optionTextSelected : null,
                              ]}
                            >
                              {option.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </PaperCard>
                );
              })}
            </View>
          )}

          <PaperCard tone="green" style={styles.actionCard}>
            <Text style={styles.actionText}>
              Da tra loi {Object.keys(selectedAnswers).length}/{data.questions.length} cau
            </Text>
            <View style={styles.actionButtons}>
              <AppButton
                disabled={isSubmitting || Boolean(result) || data.questions.length === 0}
                label={isSubmitting ? 'Dang nop...' : 'Nop bai'}
                onPress={() => {
                  void handleSubmit();
                }}
              />
              <AppButton
                disabled={isSubmitting}
                label="Lam lai"
                onPress={handleRetry}
                variant="outline"
              />
              <AppButton
                disabled={isSubmitting}
                label="Ve danh sach"
                onPress={() => {
                  if (navigation.canGoBack()) {
                    navigation.goBack();
                    return;
                  }

                  navigation.navigate('Quizzes');
                }}
                variant="ghost"
              />
            </View>
          </PaperCard>

          {result ? (
            <PaperCard tone="pink" style={styles.resultCard}>
              <Text style={styles.resultTitle}>Ket qua bai lam</Text>
              <View style={styles.resultStats}>
                <View style={styles.resultStat}>
                  <Text style={styles.resultStatValue}>
                    {result.score}/{result.total}
                  </Text>
                  <Text style={styles.resultStatLabel}>Score</Text>
                </View>
                <View style={styles.resultStat}>
                  <Text style={styles.resultStatValue}>{result.xpEarned}</Text>
                  <Text style={styles.resultStatLabel}>XP</Text>
                </View>
                <View style={styles.resultStat}>
                  <Text style={styles.resultStatValue}>{result.correctAnswers}</Text>
                  <Text style={styles.resultStatLabel}>Correct</Text>
                </View>
              </View>

              {result.wrongAnswers.length > 0 ? (
                <View style={styles.wrongAnswersList}>
                  {result.wrongAnswers.map((wrongAnswer, index) => (
                    <PaperCard
                      key={wrongAnswer.questionId}
                      style={styles.wrongAnswerCard}
                      tone={index % 2 === 0 ? 'default' : 'yellow'}
                    >
                      <Text style={styles.wrongQuestionText}>{wrongAnswer.questionText}</Text>
                      <Text style={styles.wrongAnswerText}>
                        Ban chon: {wrongAnswer.selectedAnswer ?? 'Chua tra loi'}
                      </Text>
                      <Text style={styles.correctAnswerText}>
                        Dap an dung: {wrongAnswer.correctAnswer}
                      </Text>
                      {wrongAnswer.explanation ? (
                        <Text style={styles.explanationText}>
                          Giai thich: {wrongAnswer.explanation}
                        </Text>
                      ) : null}
                    </PaperCard>
                  ))}
                </View>
              ) : (
                <Text style={styles.perfectText}>
                  Ban da tra loi dung toan bo cau hoi.
                </Text>
              )}
            </PaperCard>
          ) : null}
        </>
      ) : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  stateCard: {
    gap: spacing.md,
  },
  summaryCard: {
    gap: spacing.sm,
  },
  summaryHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  summaryTitle: {
    color: colors.ink,
    flex: 1,
    fontSize: 24,
    fontWeight: '900',
  },
  summaryBadge: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 999,
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  summaryDescription: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaBadge: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  metaBadgeText: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  questionList: {
    gap: spacing.md,
  },
  questionCard: {
    gap: spacing.sm,
  },
  questionTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 24,
  },
  questionType: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  optionsList: {
    gap: spacing.sm,
  },
  optionCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.76)',
    borderColor: 'rgba(183, 139, 94, 0.24)',
    borderRadius: 20,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  optionCardSelected: {
    backgroundColor: 'rgba(255,232,154,0.72)',
    borderColor: 'rgba(23, 50, 77, 0.24)',
  },
  optionKey: {
    backgroundColor: 'rgba(184,221,248,0.6)',
    borderRadius: 999,
    color: colors.ink,
    fontSize: 12,
    fontWeight: '900',
    overflow: 'hidden',
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  optionKeySelected: {
    backgroundColor: 'rgba(23, 50, 77, 0.92)',
    color: colors.white,
  },
  optionText: {
    color: colors.ink,
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
  },
  optionTextSelected: {
    fontWeight: '700',
  },
  actionCard: {
    gap: spacing.md,
  },
  actionText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  resultCard: {
    gap: spacing.md,
  },
  resultTitle: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '900',
  },
  resultStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  resultStat: {
    backgroundColor: 'rgba(255,255,255,0.74)',
    borderRadius: 20,
    minWidth: 90,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  resultStatValue: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '900',
  },
  resultStatLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  wrongAnswersList: {
    gap: spacing.sm,
  },
  wrongAnswerCard: {
    gap: spacing.xs,
  },
  wrongQuestionText: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 22,
  },
  wrongAnswerText: {
    color: colors.inkSoft,
    fontSize: 14,
  },
  correctAnswerText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  explanationText: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
  perfectText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
});
