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
  useGetDueReviewsQuery,
  useSubmitReviewMutation,
} from '../../features/reviews/reviewsApi';
import { getApiErrorMessage } from '../../utils/api-error';

export function ReviewPage() {
  const [handledIds, setHandledIds] = useState<string[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);

  const {
    data: dueReviews,
    error,
    isLoading,
    refetch,
  } = useGetDueReviewsQuery({ limit: 20 });
  const [submitReview, { isLoading: isSubmitting }] = useSubmitReviewMutation();

  useEffect(() => {
    const activeIds = new Set(dueReviews?.items.map((item) => item.id) ?? []);
    setHandledIds((previous) => previous.filter((itemId) => activeIds.has(itemId)));
  }, [dueReviews]);

  useEffect(() => {
    setIsFlipped(false);
  }, [dueReviews?.items.length]);

  const reviewItems =
    dueReviews?.items.filter((item) => !handledIds.includes(item.id)) ?? [];
  const currentReview = reviewItems[0] ?? null;
  const totalReviews = dueReviews?.items.length ?? 0;
  const currentIndex =
    currentReview && totalReviews > 0 ? totalReviews - reviewItems.length + 1 : totalReviews;

  async function handleSubmit(result: 'HARD' | 'GOOD' | 'EASY'): Promise<void> {
    if (!currentReview) {
      return;
    }

    try {
      await submitReview({
        vocabularyId: currentReview.id,
        result,
      }).unwrap();

      setHandledIds((previous) =>
        previous.includes(currentReview.id)
          ? previous
          : [...previous, currentReview.id],
      );
      setIsFlipped(false);
      toast.success('Đã cập nhật kết quả ôn tập.');
      void refetch();
    } catch (submitError) {
      toast.error(
        getApiErrorMessage(submitError, 'Không thể gửi kết quả ôn tập lúc này.'),
      );
    }
  }

  if (isLoading && !currentReview && totalReviews === 0) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang tải danh sách từ cần ôn..." />
      </PaperCard>
    );
  }

  if (error && !currentReview && totalReviews === 0) {
    return (
      <ErrorState
        title="Không tải được danh sách ôn tập"
        description={getApiErrorMessage(
          error,
          'Không thể lấy danh sách từ cần ôn từ API.',
        )}
        actionLabel="Thử lại"
        onAction={() => {
          void refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Student Review"
        title="Ôn lại các từ đang đến hạn"
        description="Trang review lấy danh sách từ trực tiếp từ GET /reviews/due và gửi kết quả HARD, GOOD, EASY về POST /reviews/submit."
        meta={
          <StickyNote className="rotate-0" tone="green">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Đến hạn
            </p>
            <p className="mt-2 text-3xl font-black">{dueReviews?.total ?? 0}</p>
          </StickyNote>
        }
      />

      {!currentReview && totalReviews === 0 ? (
        <EmptyState
          title="Không có từ nào cần ôn"
          description="Hôm nay lịch ôn tập của bạn đang trống. Quay lại flashcards hoặc quiz để tạo thêm nhịp học mới."
        />
      ) : !currentReview ? (
        <PaperCard className="space-y-4 bg-white/92">
          <h2 className="text-3xl font-black">Bạn đã ôn xong toàn bộ từ đến hạn.</h2>
          <p className="text-sm leading-7 text-[color:var(--ink)]/72">
            Danh sách review sẽ tự cập nhật lại ở lần truy cập tiếp theo sau khi backend tính lịch mới.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/student/flashcards">
              <HandDrawnButton>Qua flashcards</HandDrawnButton>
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
              Từ {currentIndex}/{totalReviews}
            </p>
            <HandDrawnButton
              onClick={() => {
                setIsFlipped((previous) => !previous);
              }}
              variant="secondary"
            >
              {isFlipped ? 'Xem mặt trước' : 'Lật thẻ ôn tập'}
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
                  <StickyNote className="inline-flex rotate-0" tone="yellow">
                    <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
                      Mặt trước
                    </span>
                  </StickyNote>
                  <h2 className="text-4xl font-black sm:text-5xl">{currentReview.word}</h2>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-[color:var(--ink)]/72">
                    {currentReview.phonetic ? <span>{currentReview.phonetic}</span> : null}
                    {currentReview.partOfSpeech ? (
                      <span className="rounded-full bg-[color:var(--paper-alt)] px-3 py-1 font-semibold">
                        {currentReview.partOfSpeech}
                      </span>
                    ) : null}
                  </div>
                </div>
                <p className="text-sm leading-7 text-[color:var(--ink)]/72">
                  Lật thẻ để tự đánh giá mức độ nhớ và gửi lịch ôn tiếp theo cho backend.
                </p>
              </div>
            }
            back={
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="space-y-4">
                  <StickyNote className="inline-flex rotate-0" tone="blue">
                    <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
                      Mặt sau
                    </span>
                  </StickyNote>
                  <div>
                    <p className="text-3xl font-black">{currentReview.vietnameseMeaning}</p>
                    {currentReview.englishDefinition ? (
                      <p className="mt-3 text-sm leading-7 text-[color:var(--ink)]/74">
                        {currentReview.englishDefinition}
                      </p>
                    ) : null}
                  </div>
                  <div className="rounded-[24px] bg-white/72 p-4 text-sm leading-7 text-[color:var(--ink)]/76">
                    {currentReview.examples[0]?.exampleEnglish ?? 'Chưa có ví dụ minh họa cho mục review này.'}
                    {currentReview.examples[0]?.exampleVietnamese ? (
                      <p className="mt-2">{currentReview.examples[0].exampleVietnamese}</p>
                    ) : null}
                  </div>
                </div>
                <Link
                  className="text-sm font-semibold text-[color:var(--ink)] underline-offset-4 hover:underline"
                  to={`/student/vocabularies/${currentReview.id}`}
                >
                  Mở chi tiết từ vựng
                </Link>
              </div>
            }
          />

          <div className="grid gap-3 md:grid-cols-3">
            <HandDrawnButton
              className="border-[color:var(--line)] bg-[color:var(--pink)]/72 text-[color:var(--ink)]"
              disabled={isSubmitting}
              onClick={() => {
                void handleSubmit('HARD');
              }}
              variant="secondary"
            >
              Khó
            </HandDrawnButton>
            <HandDrawnButton
              className="border-[color:var(--line)] bg-[color:var(--blue)]/72 text-[color:var(--ink)]"
              disabled={isSubmitting}
              onClick={() => {
                void handleSubmit('GOOD');
              }}
              variant="secondary"
            >
              Tạm ổn
            </HandDrawnButton>
            <HandDrawnButton
              disabled={isSubmitting}
              onClick={() => {
                void handleSubmit('EASY');
              }}
            >
              Dễ
            </HandDrawnButton>
          </div>
        </div>
      )}
    </div>
  );
}
