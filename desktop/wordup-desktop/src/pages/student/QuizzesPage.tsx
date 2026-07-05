import { useState } from 'react';
import { ChevronRight, ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';

import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import { useGetQuizzesQuery } from '../../features/quizzes/quizzesApi';
import { getApiErrorMessage } from '../../utils/api-error';

const PAGE_SIZE = 6;

export function QuizzesPage() {
  const [page, setPage] = useState(1);
  const {
    data: quizzes,
    error,
    isLoading,
    refetch,
  } = useGetQuizzesQuery({
    page,
    limit: PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Student Quizzes"
        title="Bộ quiz pastel để kiểm tra nhanh vốn từ"
        description="Danh sách quiz được lấy từ GET /quizzes với phân trang. Mỗi thẻ hiển thị topic, level và số câu hỏi trước khi bạn mở vào làm bài."
        meta={
          <StickyNote className="rotate-0" tone="pink">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Tổng quiz
            </p>
            <p className="mt-2 text-3xl font-black">
              {quizzes?.pagination.totalItems ?? 0}
            </p>
          </StickyNote>
        }
      />

      {isLoading ? (
        <PaperCard className="min-h-72">
          <LoadingState label="Đang tải danh sách quiz..." />
        </PaperCard>
      ) : error ? (
        <ErrorState
          title="Không tải được quiz"
          description={getApiErrorMessage(
            error,
            'Không thể lấy danh sách quiz từ máy chủ.',
          )}
          actionLabel="Thử lại"
          onAction={() => {
            void refetch();
          }}
        />
      ) : !quizzes || quizzes.items.length === 0 ? (
        <EmptyState
          title="Chưa có quiz nào"
          description="Khi backend có quiz đang hoạt động, danh sách pastel sẽ xuất hiện ở đây."
        />
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {quizzes.items.map((quiz, index) => (
              <Link key={quiz.id} className="block h-full" to={`/student/quizzes/${quiz.id}`}>
                <PaperCard className="flex h-full flex-col gap-5 bg-white/92 p-5 transition-transform hover:-translate-y-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <StickyNote className="inline-flex rotate-0" tone="yellow">
                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/68">
                          Quiz {index + 1}
                        </span>
                      </StickyNote>
                      <h2 className="text-2xl font-black">{quiz.title}</h2>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-[color:var(--blue)]/55">
                      <ClipboardList className="h-5 w-5 text-[color:var(--ink)]" />
                    </div>
                  </div>

                  <p className="flex-1 text-sm leading-7 text-[color:var(--ink)]/74">
                    {quiz.description ?? 'Quiz này đã sẵn sàng để bạn mở vào làm bài ngay.'}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {quiz.level ? (
                      <span className="rounded-full bg-[color:var(--paper-alt)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink)]/76">
                        {quiz.level}
                      </span>
                    ) : null}
                    {quiz.topic?.name ? (
                      <span className="rounded-full bg-[color:var(--green)]/58 px-3 py-1 text-sm font-semibold text-[color:var(--ink)]">
                        {quiz.topic.name}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between rounded-[22px] bg-[color:var(--paper)]/82 px-4 py-3 text-sm font-semibold text-[color:var(--ink)]">
                    <span>{quiz.questionCount} câu hỏi</span>
                    <ChevronRight className="h-4 w-4" />
                  </div>
                </PaperCard>
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[color:var(--ink)]/72">
              Trang {quizzes.pagination.page}/{quizzes.pagination.totalPages}
            </p>
            <div className="flex flex-wrap gap-3">
              <HandDrawnButton
                disabled={!quizzes.pagination.hasPreviousPage}
                onClick={() => {
                  setPage((previous) => Math.max(previous - 1, 1));
                }}
                variant="secondary"
              >
                Trang trước
              </HandDrawnButton>
              <HandDrawnButton
                disabled={!quizzes.pagination.hasNextPage}
                onClick={() => {
                  setPage((previous) => previous + 1);
                }}
              >
                Trang sau
              </HandDrawnButton>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
