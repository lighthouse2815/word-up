import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { Flashcard } from '../../components/common/Flashcard';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import {
  useGetTodayLearningQuery,
  useSubmitLearningMutation,
} from '../../features/learning/learningApi';
import { useGetDueReviewsQuery } from '../../features/reviews/reviewsApi';
import { getApiErrorMessage } from '../../utils/api-error';

export function FlashcardsPage() {
  const [handledIds, setHandledIds] = useState<string[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionHandledCount, setSessionHandledCount] = useState(0);
  const [sessionSourceLabel, setSessionSourceLabel] = useState<string | null>(null);
  const [sessionTotal, setSessionTotal] = useState(0);

  const {
    data: todayLearning,
    error: todayError,
    isLoading: isTodayLoading,
    refetch: refetchToday,
  } = useGetTodayLearningQuery();
  const {
    data: dueReviews,
    error: dueError,
  } = useGetDueReviewsQuery({ limit: 12 });
  const [submitLearning, { isLoading: isSubmitting }] = useSubmitLearningMutation();

  const sourceItems =
    todayLearning?.items.length
      ? todayLearning.items
      : (dueReviews?.items ?? []);
  const sourceLabel =
    todayLearning?.items.length
      ? 'learning/today'
      : dueReviews?.items.length
        ? 'reviews/due'
        : null;

  useEffect(() => {
    const activeIds = new Set(sourceItems.map((item) => item.id));
    setHandledIds((previous) => previous.filter((itemId) => activeIds.has(itemId)));
  }, [sourceItems]);

  useEffect(() => {
    if (sourceItems.length === 0) {
      if (sessionHandledCount === 0) {
        setSessionSourceLabel(null);
        setSessionTotal(0);
      }
      return;
    }

    if (sessionSourceLabel !== sourceLabel) {
      setHandledIds([]);
      setSessionHandledCount(0);
      setSessionSourceLabel(sourceLabel);
      setSessionTotal(sourceItems.length);
      return;
    }

    setSessionTotal((previous) => Math.max(previous, sourceItems.length));
  }, [sessionHandledCount, sessionSourceLabel, sourceItems, sourceLabel]);

  useEffect(() => {
    setIsFlipped(false);
  }, [sourceItems.length]);

  const visibleItems = sourceItems.filter((item) => !handledIds.includes(item.id));
  const currentCard = visibleItems[0] ?? null;
  const totalCards = sessionTotal || sourceItems.length;
  const currentIndex = currentCard ? Math.min(sessionHandledCount + 1, totalCards) : totalCards;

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
      toast.success('Đã lưu phản hồi flashcard.');
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể gửi kết quả học flashcard lúc này.'),
      );
    }
  }

  if (isTodayLoading && !currentCard && totalCards === 0) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang tải bộ flashcard..." />
      </PaperCard>
    );
  }

  if ((todayError || dueError) && !currentCard && totalCards === 0) {
    return (
      <ErrorState
        title="Không tải được flashcards"
        description={getApiErrorMessage(
          todayError ?? dueError,
          'Không thể lấy dữ liệu học cho flashcards.',
        )}
        actionLabel="Thử lại"
        onAction={() => {
          void refetchToday();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Student Flashcards"
        title="Lật thẻ và chấm nhanh cảm giác nhớ của bạn"
        description="Trang này ưu tiên lấy dữ liệu từ GET /learning/today. Nếu hôm nay chưa có thẻ mới, nó sẽ rơi về danh sách từ đang đến hạn ôn tập."
        meta={
          <StickyNote className="rotate-0" tone="yellow">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Nguồn dữ liệu
            </p>
            <p className="mt-2 text-lg font-black">
              {sourceLabel ?? 'chưa có dữ liệu'}
            </p>
          </StickyNote>
        }
      />

      {!currentCard && totalCards === 0 ? (
        <EmptyState
          title="Hiện chưa có flashcard để học"
          description="Khi API trả về từ mới hoặc từ cần ôn, thẻ lật sẽ xuất hiện ngay tại đây."
        />
      ) : !currentCard ? (
        <PaperCard className="space-y-4 bg-white/92">
          <h2 className="text-3xl font-black">Bạn đã xử lý hết flashcards của phiên này.</h2>
          <p className="text-sm leading-7 text-[color:var(--ink)]/72">
            Có thể chuyển sang review hoặc mở danh sách quiz để giữ nhịp học tiếp.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/student/review">
              <HandDrawnButton>Đi ôn tập</HandDrawnButton>
            </Link>
            <Link to="/student/quizzes">
              <HandDrawnButton variant="secondary">Mở quiz</HandDrawnButton>
            </Link>
          </div>
        </PaperCard>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold text-[color:var(--ink)]/72">
              Tiến độ {currentIndex}/{totalCards}
            </p>
            <HandDrawnButton
              onClick={() => {
                setIsFlipped((previous) => !previous);
              }}
              variant="secondary"
            >
              {isFlipped ? 'Xem mặt trước' : 'Lật thẻ'}
            </HandDrawnButton>
          </div>

          <Flashcard
            isFlipped={isFlipped}
            onFlip={() => {
              setIsFlipped((previous) => !previous);
            }}
            front={
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="space-y-3">
                  <StickyNote className="inline-flex rotate-0" tone="blue">
                    <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
                      Mặt trước
                    </span>
                  </StickyNote>
                  <h2 className="text-4xl font-black sm:text-5xl">{currentCard.word}</h2>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-[color:var(--ink)]/72">
                    {currentCard.phonetic ? <span>{currentCard.phonetic}</span> : null}
                    {currentCard.partOfSpeech ? (
                      <span className="rounded-full bg-[color:var(--paper-alt)] px-3 py-1 font-semibold">
                        {currentCard.partOfSpeech}
                      </span>
                    ) : null}
                  </div>
                </div>
                <p className="text-sm leading-7 text-[color:var(--ink)]/72">
                  Nhấn vào thẻ hoặc nút “Lật thẻ” để xem nghĩa và ví dụ.
                </p>
              </div>
            }
            back={
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="space-y-4">
                  <StickyNote className="inline-flex rotate-0" tone="pink">
                    <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
                      Mặt sau
                    </span>
                  </StickyNote>
                  <div>
                    <p className="text-3xl font-black">{currentCard.vietnameseMeaning}</p>
                    {currentCard.englishDefinition ? (
                      <p className="mt-3 text-sm leading-7 text-[color:var(--ink)]/74">
                        {currentCard.englishDefinition}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-3 rounded-[24px] bg-white/70 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                      Ví dụ
                    </p>
                    <p className="text-sm font-semibold leading-7 text-[color:var(--ink)]">
                      {currentCard.examples[0]?.exampleEnglish ?? 'Chưa có ví dụ minh họa.'}
                    </p>
                    {currentCard.examples[0]?.exampleVietnamese ? (
                      <p className="text-sm leading-7 text-[color:var(--ink)]/72">
                        {currentCard.examples[0].exampleVietnamese}
                      </p>
                    ) : null}
                  </div>
                </div>
                <Link
                  className="text-sm font-semibold text-[color:var(--ink)] underline-offset-4 hover:underline"
                  to={`/student/vocabularies/${currentCard.id}`}
                >
                  Mở chi tiết từ vựng
                </Link>
              </div>
            }
          />

          <div className="grid gap-3 md:grid-cols-3">
            <HandDrawnButton
              disabled={isSubmitting}
              onClick={() => {
                void handleSubmit('REMEMBERED', true);
              }}
            >
              Nhớ
            </HandDrawnButton>
            <HandDrawnButton
              className="border-[color:var(--line)] bg-[color:var(--blue)]/72 text-[color:var(--ink)]"
              disabled={isSubmitting}
              onClick={() => {
                void handleSubmit('LEARNING', false);
              }}
              variant="secondary"
            >
              Chưa nhớ
            </HandDrawnButton>
            <HandDrawnButton
              className="border-[color:var(--line)] bg-[color:var(--pink)]/72 text-[color:var(--ink)]"
              disabled={isSubmitting}
              onClick={() => {
                void handleSubmit('DIFFICULT', false);
              }}
              variant="secondary"
            >
              Khó
            </HandDrawnButton>
          </div>
        </div>
      )}
    </div>
  );
}
