import { useEffect, useState } from 'react';
import { Link2, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { ResultCard } from '../../components/common/ResultCard';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import {
  useGetMatchingGameByIdQuery,
  useGetMatchingGamesQuery,
  useSubmitMatchingGameMutation,
} from '../../features/games/gamesApi';
import { cn } from '../../utils/cn';
import { getApiErrorMessage } from '../../utils/api-error';

function shuffle<T>(items: T[]): T[] {
  const nextItems = [...items];

  for (let index = nextItems.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [nextItems[index], nextItems[swapIndex]] = [nextItems[swapIndex], nextItems[index]];
  }

  return nextItems;
}

export function MatchingGamePage() {
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [selectedMeaning, setSelectedMeaning] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Array<{ word: string; meaning: string }>>([]);
  const [shuffledMeanings, setShuffledMeanings] = useState<string[]>([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const {
    data: games,
    error: gamesError,
    isLoading: isGamesLoading,
    refetch: refetchGames,
  } = useGetMatchingGamesQuery({
    page: 1,
    limit: 8,
  });
  const {
    data: gameDetail,
    error: detailError,
    isLoading: isDetailLoading,
    refetch: refetchDetail,
  } = useGetMatchingGameByIdQuery(selectedGameId ?? '', {
    skip: !selectedGameId,
  });
  const [
    submitMatchingGame,
    { data: submitResult, isLoading: isSubmitting, reset: resetSubmitResult },
  ] =
    useSubmitMatchingGameMutation();

  useEffect(() => {
    if (!selectedGameId && games?.items.length) {
      setSelectedGameId(games.items[0].id);
    }
  }, [games, selectedGameId]);

  useEffect(() => {
    setPairs([]);
    setSelectedWord(null);
    setSelectedMeaning(null);
    setHasSubmitted(false);
    resetSubmitResult();
    setShuffledMeanings([]);
  }, [selectedGameId]);

  useEffect(() => {
    if (!gameDetail || shuffledMeanings.length > 0) {
      return;
    }

    setShuffledMeanings(shuffle(gameDetail.items.map((item) => item.meaning)));
  }, [gameDetail, shuffledMeanings.length]);

  function commitPair(word: string, meaning: string): void {
    setPairs((previous) => {
      const nextPairs = previous.filter(
        (pair) => pair.word !== word && pair.meaning !== meaning,
      );

      return [...nextPairs, { word, meaning }];
    });
    setSelectedWord(null);
    setSelectedMeaning(null);
  }

  function handleWordClick(word: string): void {
    if (hasSubmitted) {
      return;
    }

    if (selectedMeaning) {
      commitPair(word, selectedMeaning);
      return;
    }

    setSelectedWord((previous) => (previous === word ? null : word));
  }

  function handleMeaningClick(meaning: string): void {
    if (hasSubmitted) {
      return;
    }

    if (selectedWord) {
      commitPair(selectedWord, meaning);
      return;
    }

    setSelectedMeaning((previous) => (previous === meaning ? null : meaning));
  }

  function handleReset(): void {
    setPairs([]);
    setSelectedWord(null);
    setSelectedMeaning(null);
    setHasSubmitted(false);
    resetSubmitResult();
    if (gameDetail) {
      setShuffledMeanings(shuffle(gameDetail.items.map((item) => item.meaning)));
    }
  }

  async function handleSubmit(): Promise<void> {
    if (!selectedGameId || pairs.length === 0) {
      toast.error('Bạn cần ghép ít nhất một cặp trước khi nộp bài.');
      return;
    }

    try {
      await submitMatchingGame({
        id: selectedGameId,
        body: {
          pairs,
        },
      }).unwrap();
      setHasSubmitted(true);
      toast.success('Đã nộp kết quả trò chơi ghép đôi.');
    } catch (submitError) {
      toast.error(
        getApiErrorMessage(submitError, 'Không thể nộp kết quả ghép đôi lúc này.'),
      );
    }
  }

  const pairedWords = new Set(pairs.map((pair) => pair.word));
  const pairedMeanings = new Set(pairs.map((pair) => pair.meaning));

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Matching Game"
        title="Bài tập nối từ như trên trang vở"
        description="Trang này lấy danh sách game từ GET /games/matching, chọn một game để mở chi tiết và gửi các cặp ghép qua POST /games/matching/:id/submit."
        meta={
          <StickyNote className="rotate-0" tone="yellow">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Game khả dụng
            </p>
            <p className="mt-2 text-3xl font-black">{games?.items.length ?? 0}</p>
          </StickyNote>
        }
      />

      {isGamesLoading ? (
        <PaperCard className="min-h-72">
          <LoadingState label="Đang tải danh sách matching game..." />
        </PaperCard>
      ) : gamesError ? (
        <ErrorState
          title="Không tải được trò chơi"
          description={getApiErrorMessage(
            gamesError,
            'Không thể lấy danh sách matching game từ máy chủ.',
          )}
          actionLabel="Thử lại"
          onAction={() => {
            void refetchGames();
          }}
        />
      ) : !games || games.items.length === 0 ? (
        <EmptyState
          title="Chưa có matching game"
          description="Khi backend seed game ghép đôi, bạn sẽ chọn được bài tập ngay ở đây."
        />
      ) : (
        <>
          <PaperCard className="space-y-4 bg-white/90">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Chọn game
            </p>
            <div className="flex flex-wrap gap-3">
              {games.items.map((game) => (
                <button
                  key={game.id}
                  className={cn(
                    'rounded-full border-2 px-4 py-3 text-sm font-semibold transition hover:-translate-y-0.5',
                    selectedGameId === game.id
                      ? 'border-[color:var(--ink)]/45 bg-[color:var(--blue)]/48 text-[color:var(--ink)]'
                      : 'border-[color:var(--line)]/24 bg-white text-[color:var(--ink)]/75',
                  )}
                  onClick={() => {
                    setSelectedGameId(game.id);
                  }}
                  type="button"
                >
                  {game.title}
                </button>
              ))}
            </div>
          </PaperCard>

          {isDetailLoading ? (
            <PaperCard className="min-h-72">
              <LoadingState label="Đang tải nội dung game..." />
            </PaperCard>
          ) : detailError ? (
            <ErrorState
              title="Không tải được game chi tiết"
              description={getApiErrorMessage(
                detailError,
                'Không thể mở nội dung matching game này.',
              )}
              actionLabel="Thử lại"
              onAction={() => {
                void refetchDetail();
              }}
            />
          ) : gameDetail ? (
            <div className="space-y-6">
              {submitResult ? (
                <ResultCard
                  score={submitResult.score}
                  title={gameDetail.title}
                  total={submitResult.total}
                  xpEarned={submitResult.xpEarned}
                  details={
                    <div className="space-y-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-[24px] bg-[color:var(--green)]/34 px-5 py-4">
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
                            Cặp đúng
                          </p>
                          <p className="mt-2 text-3xl font-black">
                            {submitResult.correctPairs}
                          </p>
                        </div>
                        <div className="rounded-[24px] bg-[color:var(--pink)]/34 px-5 py-4">
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
                            Cặp sai
                          </p>
                          <p className="mt-2 text-3xl font-black">
                            {submitResult.wrongPairs.length}
                          </p>
                        </div>
                      </div>

                      {submitResult.wrongPairs.length > 0 ? (
                        <div className="space-y-3">
                          {submitResult.wrongPairs.map((pair) => (
                            <div
                              key={`${pair.word}-${pair.correctMeaning}`}
                              className="rounded-[22px] bg-[color:var(--paper)]/78 px-4 py-4 text-sm leading-7 text-[color:var(--ink)]/76"
                            >
                              <strong>{pair.word}</strong>: bạn chọn{' '}
                              {pair.selectedMeaning ?? 'trống'}, đúng là{' '}
                              {pair.correctMeaning}.
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  }
                />
              ) : null}

              <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_320px]">
                <PaperCard className="space-y-4 bg-white/92">
                  <h2 className="text-xl font-black">Cột từ</h2>
                  <div className="grid gap-3">
                    {gameDetail.items.map((item) => (
                      <button
                        key={item.id}
                        className={cn(
                          'rounded-[22px] border-2 px-4 py-4 text-left text-sm font-semibold transition hover:-translate-y-0.5',
                          selectedWord === item.word
                            ? 'border-[color:var(--ink)]/45 bg-[color:var(--yellow)]/46'
                            : pairedWords.has(item.word)
                              ? 'border-emerald-300 bg-emerald-50'
                              : 'border-[color:var(--line)]/24 bg-[color:var(--paper)]/76',
                        )}
                        onClick={() => {
                          handleWordClick(item.word);
                        }}
                        type="button"
                      >
                        {item.word}
                      </button>
                    ))}
                  </div>
                </PaperCard>

                <PaperCard className="space-y-4 bg-white/92">
                  <h2 className="text-xl font-black">Cột nghĩa</h2>
                  <div className="grid gap-3">
                    {shuffledMeanings.map((meaning) => (
                      <button
                        key={meaning}
                        className={cn(
                          'rounded-[22px] border-2 px-4 py-4 text-left text-sm leading-7 transition hover:-translate-y-0.5',
                          selectedMeaning === meaning
                            ? 'border-[color:var(--ink)]/45 bg-[color:var(--blue)]/46'
                            : pairedMeanings.has(meaning)
                              ? 'border-emerald-300 bg-emerald-50'
                              : 'border-[color:var(--line)]/24 bg-[color:var(--paper)]/76',
                        )}
                        onClick={() => {
                          handleMeaningClick(meaning);
                        }}
                        type="button"
                      >
                        {meaning}
                      </button>
                    ))}
                  </div>
                </PaperCard>

                <PaperCard className="space-y-5 bg-white/88">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                      Cặp đã chọn
                    </p>
                    <p className="text-sm leading-7 text-[color:var(--ink)]/72">
                      Chọn một từ, rồi chọn một nghĩa để tạo cặp tạm thời.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {pairs.length > 0 ? (
                      pairs.map((pair) => (
                        <button
                          key={`${pair.word}-${pair.meaning}`}
                          className="flex w-full items-center gap-3 rounded-[20px] bg-[color:var(--paper)]/84 px-4 py-3 text-left text-sm text-[color:var(--ink)]"
                          disabled={hasSubmitted}
                          onClick={() => {
                            setPairs((previous) =>
                              previous.filter(
                                (item) =>
                                  item.word !== pair.word || item.meaning !== pair.meaning,
                              ),
                            );
                          }}
                          type="button"
                        >
                          <Link2 className="h-4 w-4 shrink-0" />
                          <span className="flex-1">
                            {pair.word} - {pair.meaning}
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className="rounded-[22px] bg-[color:var(--paper)]/78 px-4 py-4 text-sm leading-7 text-[color:var(--ink)]/72">
                        Chưa có cặp nào được tạo.
                      </div>
                    )}
                  </div>

                  <div className="grid gap-3">
                    <HandDrawnButton
                      disabled={isSubmitting || hasSubmitted || pairs.length === 0}
                      onClick={() => {
                        void handleSubmit();
                      }}
                    >
                      {isSubmitting ? 'Đang nộp...' : 'Nộp bài ghép đôi'}
                    </HandDrawnButton>
                    <HandDrawnButton onClick={handleReset} variant="secondary">
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Chơi lại
                    </HandDrawnButton>
                  </div>
                </PaperCard>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
