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
import {
  useGetMatchingGameByIdQuery,
  useGetMatchingGamesQuery,
  useSubmitMatchingGameMutation,
} from '../../features/games/gamesApi';
import type { StudentStackParamList } from '../../navigation/types';
import type { MatchingGameItem, MatchingGameSubmitResult } from '../../types/responses';
import { colors, spacing } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/api-error';

type Props = NativeStackScreenProps<StudentStackParamList, 'MatchingGame'>;
type GamePair = {
  word: string;
  meaning: string;
};
type FeedbackState = {
  tone: 'success' | 'info' | 'error';
  message: string;
};

function shuffleItems<T>(items: T[]): T[] {
  const nextItems = [...items];

  for (let index = nextItems.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [nextItems[index], nextItems[swapIndex]] = [nextItems[swapIndex], nextItems[index]];
  }

  return nextItems;
}

export function MatchingGameScreen({ route }: Props) {
  const routeGameId = route.params?.gameId;
  const [selectedGameId, setSelectedGameId] = useState<string | null>(routeGameId ?? null);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [selectedMeaning, setSelectedMeaning] = useState<string | null>(null);
  const [pairs, setPairs] = useState<GamePair[]>([]);
  const [result, setResult] = useState<MatchingGameSubmitResult | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [meaningOptions, setMeaningOptions] = useState<MatchingGameItem[]>([]);

  const {
    data: gamesData,
    error: gamesError,
    isLoading: isGamesLoading,
    isFetching: isGamesFetching,
    refetch: refetchGames,
  } = useGetMatchingGamesQuery({ limit: 20 });
  const {
    data: gameDetail,
    error: gameDetailError,
    isLoading: isGameDetailLoading,
    isFetching: isGameDetailFetching,
    refetch: refetchGameDetail,
  } = useGetMatchingGameByIdQuery(selectedGameId ?? '', {
    skip: !selectedGameId,
  });
  const [submitMatchingGame, { isLoading: isSubmitting }] = useSubmitMatchingGameMutation();

  useEffect(() => {
    if (gamesData?.items.length && !selectedGameId) {
      setSelectedGameId(routeGameId ?? gamesData.items[0].id);
    }
  }, [gamesData, routeGameId, selectedGameId]);

  useEffect(() => {
    setSelectedWord(null);
    setSelectedMeaning(null);
    setPairs([]);
    setResult(null);
    setFeedback(null);
    setMeaningOptions(gameDetail?.items ? shuffleItems(gameDetail.items) : []);
  }, [gameDetail?.id]);

  const usedWords = new Set(pairs.map((pair) => pair.word));
  const usedMeanings = new Set(pairs.map((pair) => pair.meaning));

  function addPair(word: string, meaning: string): void {
    setPairs((currentPairs) => {
      if (
        currentPairs.some((pair) => pair.word === word || pair.meaning === meaning)
      ) {
        return currentPairs;
      }

      return [...currentPairs, { word, meaning }];
    });
    setSelectedWord(null);
    setSelectedMeaning(null);
    setFeedback(null);
  }

  function handleSelectWord(word: string): void {
    if (usedWords.has(word)) {
      return;
    }

    if (selectedMeaning) {
      addPair(word, selectedMeaning);
      return;
    }

    setSelectedWord((current) => (current === word ? null : word));
  }

  function handleSelectMeaning(meaning: string): void {
    if (usedMeanings.has(meaning)) {
      return;
    }

    if (selectedWord) {
      addPair(selectedWord, meaning);
      return;
    }

    setSelectedMeaning((current) => (current === meaning ? null : meaning));
  }

  function resetPairs(): void {
    setSelectedWord(null);
    setSelectedMeaning(null);
    setPairs([]);
    setResult(null);
    setFeedback(null);
    setMeaningOptions(gameDetail?.items ? shuffleItems(gameDetail.items) : []);
  }

  async function handleSubmit(): Promise<void> {
    if (!selectedGameId || !gameDetail) {
      return;
    }

    if (gameDetail.items.length === 0) {
      setFeedback({
        tone: 'info',
        message: 'Game nay hien chua co cap nao de nop bai.',
      });
      return;
    }

    if (pairs.length === 0) {
      setFeedback({
        tone: 'error',
        message: 'Ban can tao it nhat mot cap ghep truoc khi nop bai.',
      });
      return;
    }

    try {
      const submitResult = await submitMatchingGame({
        id: selectedGameId,
        body: {
          pairs: pairs.map((pair) => ({
            word: pair.word,
            meaning: pair.meaning,
          })),
        },
      }).unwrap();

      setResult(submitResult);
      setFeedback({
        tone: 'success',
        message: `Da nop matching game thanh cong. Ban nhan ${submitResult.xpEarned} XP.`,
      });
    } catch (submitError) {
      setFeedback({
        tone: 'error',
        message: getApiErrorMessage(
          submitError,
          'Khong the nop matching game luc nay.',
        ),
      });
    }
  }

  return (
    <ScreenShell>
      <SectionHeader
        eyebrow="Matching game"
        title="Matching notebook"
        description="Chon game, ghep word voi meaning, reset cap neu can, roi nop bai de xem score va XP."
      />

      {feedback ? <FeedbackBanner message={feedback.message} tone={feedback.tone} /> : null}

      {isGamesLoading ? (
        <PaperCard>
          <LoadingState label="Dang tai danh sach matching games tu GET /games/matching..." />
        </PaperCard>
      ) : gamesError ? (
        <PaperCard tone="pink" style={styles.stateCard}>
          <ErrorState
            title="Khong tai duoc matching games"
            description={getApiErrorMessage(gamesError, 'Khong the tai matching game list.')}
          />
          <AppButton
            label="Thu lai"
            onPress={() => {
              void refetchGames();
            }}
            variant="secondary"
          />
        </PaperCard>
      ) : !gamesData?.items.length ? (
        <PaperCard tone="blue">
          <EmptyState
            title="Chua co matching game"
            description="Backend hien chua tra ve game nao cho student mobile."
          />
        </PaperCard>
      ) : (
        <>
          <PaperCard tone="default" style={styles.selectorCard}>
            <View style={styles.selectorHeader}>
              <Text style={styles.selectorTitle}>Chon game</Text>
              <Text style={styles.selectorHint}>
                {gamesData.items.length} game{isGamesFetching ? ' · Dang dong bo...' : ''}
              </Text>
            </View>

            <View style={styles.selectorList}>
              {gamesData.items.map((game) => {
                const isSelected = selectedGameId === game.id;

                return (
                  <Pressable
                    key={game.id}
                    onPress={() => {
                      setSelectedGameId(game.id);
                    }}
                    style={[
                      styles.selectorItem,
                      isSelected ? styles.selectorItemSelected : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.selectorItemTitle,
                        isSelected ? styles.selectorItemTitleSelected : null,
                      ]}
                    >
                      {game.title}
                    </Text>
                    <Text
                      style={[
                        styles.selectorItemMeta,
                        isSelected ? styles.selectorItemMetaSelected : null,
                      ]}
                    >
                      {game.level ?? 'All levels'} · {game.itemCount} cap
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </PaperCard>

          {!selectedGameId || isGameDetailLoading ? (
            <PaperCard>
              <LoadingState label="Dang tai matching game detail..." />
            </PaperCard>
          ) : gameDetailError ? (
            <PaperCard tone="pink" style={styles.stateCard}>
              <ErrorState
                title="Khong tai duoc game detail"
                description={getApiErrorMessage(
                  gameDetailError,
                  'Khong the tai matching game detail.',
                )}
              />
              <AppButton
                label="Thu lai"
                onPress={() => {
                  void refetchGameDetail();
                }}
                variant="secondary"
              />
            </PaperCard>
          ) : gameDetail ? (
            <>
              <PaperCard tone="green" style={styles.gameSummaryCard}>
                <View style={styles.gameSummaryHeader}>
                  <Text style={styles.gameTitle}>{gameDetail.title}</Text>
                  <Text style={styles.levelBadge}>{gameDetail.level ?? 'All levels'}</Text>
                </View>
                <View style={styles.gameMetaRow}>
                  <View style={styles.metaBadge}>
                    <Text style={styles.metaBadgeText}>
                      {gameDetail.topic?.name ?? 'General topic'}
                    </Text>
                  </View>
                  <View style={styles.metaBadge}>
                    <Text style={styles.metaBadgeText}>
                      {gameDetail.items.length} item{gameDetail.items.length === 1 ? '' : 's'}
                    </Text>
                  </View>
                </View>
              </PaperCard>

              {gameDetail.items.length === 0 ? (
                <PaperCard tone="yellow">
                  <EmptyState
                    title="Game chua co item"
                    description="Matching game nay hien chua co cap word/meaning nao de choi."
                  />
                </PaperCard>
              ) : (
                <>
                  <PaperCard tone="yellow" style={styles.boardCard}>
                    <View style={styles.boardHeader}>
                      <Text style={styles.boardTitle}>Ghep doi</Text>
                      <Text style={styles.boardHint}>
                        {pairs.length}/{gameDetail.items.length} cap da tao
                        {isGameDetailFetching ? ' · Dang dong bo...' : ''}
                      </Text>
                    </View>

                    <View style={styles.columns}>
                      <View style={styles.column}>
                        <Text style={styles.columnTitle}>Word</Text>
                        {gameDetail.items.map((item) => {
                          const isUsed = usedWords.has(item.word);
                          const isSelected = selectedWord === item.word;

                          return (
                            <Pressable
                              key={item.id}
                              disabled={isUsed || isSubmitting || Boolean(result)}
                              onPress={() => {
                                handleSelectWord(item.word);
                              }}
                              style={[
                                styles.choiceCard,
                                styles.wordChoice,
                                isSelected ? styles.choiceCardSelected : null,
                                isUsed ? styles.choiceCardDisabled : null,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.choiceText,
                                  isSelected ? styles.choiceTextSelected : null,
                                ]}
                              >
                                {item.word}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>

                      <View style={styles.column}>
                        <Text style={styles.columnTitle}>Meaning</Text>
                        {meaningOptions.map((item) => {
                          const isUsed = usedMeanings.has(item.meaning);
                          const isSelected = selectedMeaning === item.meaning;

                          return (
                            <Pressable
                              key={`${gameDetail.id}-${item.id}`}
                              disabled={isUsed || isSubmitting || Boolean(result)}
                              onPress={() => {
                                handleSelectMeaning(item.meaning);
                              }}
                              style={[
                                styles.choiceCard,
                                styles.meaningChoice,
                                isSelected ? styles.choiceCardSelected : null,
                                isUsed ? styles.choiceCardDisabled : null,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.choiceText,
                                  isSelected ? styles.choiceTextSelected : null,
                                ]}
                              >
                                {item.meaning}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  </PaperCard>

                  <PaperCard tone="default" style={styles.pairsCard}>
                    <View style={styles.boardHeader}>
                      <Text style={styles.boardTitle}>Cap da chon</Text>
                      <AppButton
                        disabled={isSubmitting}
                        label="Reset pairs"
                        onPress={resetPairs}
                        variant="outline"
                      />
                    </View>

                    {pairs.length > 0 ? (
                      <View style={styles.pairsList}>
                        {pairs.map((pair, index) => (
                          <View key={`${pair.word}-${pair.meaning}`} style={styles.pairRow}>
                            <Text style={styles.pairIndex}>{index + 1}.</Text>
                            <View style={styles.pairContent}>
                              <Text style={styles.pairText}>
                                {pair.word} = {pair.meaning}
                              </Text>
                            </View>
                            {!result ? (
                              <AppButton
                                disabled={isSubmitting}
                                label="Bo"
                                onPress={() => {
                                  setPairs((currentPairs) =>
                                    currentPairs.filter(
                                      (currentPair) =>
                                        !(
                                          currentPair.word === pair.word &&
                                          currentPair.meaning === pair.meaning
                                        ),
                                    ),
                                  );
                                }}
                                variant="ghost"
                              />
                            ) : null}
                          </View>
                        ))}
                      </View>
                    ) : (
                      <EmptyState
                        title="Chua co cap nao"
                        description="Chon mot word roi chon mot meaning de tao pair."
                      />
                    )}
                  </PaperCard>

                  <PaperCard tone="blue" style={styles.submitCard}>
                    <View style={styles.actionRow}>
                      <AppButton
                        disabled={isSubmitting || gameDetail.items.length === 0}
                        label={isSubmitting ? 'Dang nop...' : 'Nop game'}
                        onPress={() => {
                          void handleSubmit();
                        }}
                      />
                      <AppButton
                        disabled={isSubmitting}
                        label="Choi lai"
                        onPress={resetPairs}
                        variant="secondary"
                      />
                    </View>
                  </PaperCard>

                  {result ? (
                    <PaperCard tone="pink" style={styles.resultCard}>
                      <Text style={styles.resultTitle}>Ket qua matching game</Text>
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
                          <Text style={styles.resultStatValue}>{result.correctPairs}</Text>
                          <Text style={styles.resultStatLabel}>Correct pairs</Text>
                        </View>
                      </View>

                      {result.wrongPairs.length > 0 ? (
                        <View style={styles.wrongPairsList}>
                          {result.wrongPairs.map((wrongPair, index) => (
                            <PaperCard
                              key={`${wrongPair.word}-${index}`}
                              style={styles.wrongPairCard}
                              tone={index % 2 === 0 ? 'default' : 'yellow'}
                            >
                              <Text style={styles.wrongPairWord}>{wrongPair.word}</Text>
                              <Text style={styles.wrongPairText}>
                                Ban chon: {wrongPair.selectedMeaning ?? 'Chua ghep'}
                              </Text>
                              <Text style={styles.correctPairText}>
                                Dap an dung: {wrongPair.correctMeaning}
                              </Text>
                            </PaperCard>
                          ))}
                        </View>
                      ) : (
                        <Text style={styles.perfectText}>
                          Ban da ghep dung toan bo cap trong game nay.
                        </Text>
                      )}
                    </PaperCard>
                  ) : null}
                </>
              )}
            </>
          ) : null}
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  stateCard: {
    gap: spacing.md,
  },
  selectorCard: {
    gap: spacing.md,
  },
  selectorHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  selectorTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  selectorHint: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  selectorList: {
    gap: spacing.sm,
  },
  selectorItem: {
    backgroundColor: 'rgba(255,255,255,0.76)',
    borderColor: 'rgba(183, 139, 94, 0.24)',
    borderRadius: 20,
    borderWidth: 1.5,
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  selectorItemSelected: {
    backgroundColor: 'rgba(184,221,248,0.58)',
    borderColor: 'rgba(23, 50, 77, 0.24)',
  },
  selectorItemTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  selectorItemTitleSelected: {
    color: colors.ink,
  },
  selectorItemMeta: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  selectorItemMetaSelected: {
    color: colors.ink,
  },
  gameSummaryCard: {
    gap: spacing.sm,
  },
  gameSummaryHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  gameTitle: {
    color: colors.ink,
    flex: 1,
    fontSize: 22,
    fontWeight: '900',
  },
  levelBadge: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 999,
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  gameMetaRow: {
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
  boardCard: {
    gap: spacing.md,
  },
  boardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  boardTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  boardHint: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  columns: {
    gap: spacing.md,
  },
  column: {
    gap: spacing.sm,
  },
  columnTitle: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  choiceCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  wordChoice: {
    backgroundColor: 'rgba(255,232,154,0.42)',
    borderColor: 'rgba(183, 139, 94, 0.24)',
  },
  meaningChoice: {
    backgroundColor: 'rgba(184,221,248,0.34)',
    borderColor: 'rgba(23, 50, 77, 0.16)',
  },
  choiceCardSelected: {
    borderColor: 'rgba(23, 50, 77, 0.42)',
    transform: [{ translateY: 1 }],
  },
  choiceCardDisabled: {
    opacity: 0.45,
  },
  choiceText: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '700',
  },
  choiceTextSelected: {
    color: colors.ink,
  },
  pairsCard: {
    gap: spacing.md,
  },
  pairsList: {
    gap: spacing.sm,
  },
  pairRow: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.76)',
    borderRadius: 20,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  pairIndex: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
  },
  pairContent: {
    flex: 1,
  },
  pairText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 22,
  },
  submitCard: {
    gap: spacing.md,
  },
  actionRow: {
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
  wrongPairsList: {
    gap: spacing.sm,
  },
  wrongPairCard: {
    gap: spacing.xs,
  },
  wrongPairWord: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  wrongPairText: {
    color: colors.inkSoft,
    fontSize: 14,
  },
  correctPairText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  perfectText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
});
