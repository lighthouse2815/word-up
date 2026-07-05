import { useEffect, useState } from 'react';
import { ArrowLeft, BookCopy } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import { VocabularyCard } from '../../components/common/VocabularyCard';
import {
  useGetTopicByIdQuery,
  useGetTopicVocabulariesQuery,
} from '../../features/topics/topicsApi';
import { getApiErrorMessage } from '../../utils/api-error';

const PAGE_SIZE = 8;

export function TopicDetailPage() {
  const { id } = useParams();
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [id]);

  const {
    data: topic,
    error: topicError,
    isLoading: isTopicLoading,
    refetch: refetchTopic,
  } = useGetTopicByIdQuery(id ?? '', {
    skip: !id,
  });

  const {
    data: vocabularyList,
    error: vocabularyError,
    isLoading: isVocabularyLoading,
    refetch: refetchVocabularies,
  } = useGetTopicVocabulariesQuery(
    {
      id: id ?? '',
      page,
      limit: PAGE_SIZE,
    },
    {
      skip: !id,
    },
  );

  if (!id) {
    return (
      <ErrorState
        title="Thiếu mã chủ đề"
        description="Không tìm thấy mã chủ đề trên đường dẫn hiện tại."
      />
    );
  }

  if (topicError && !topic) {
    return (
      <ErrorState
        title="Không mở được chủ đề"
        description={getApiErrorMessage(
          topicError,
          'Không thể lấy chi tiết chủ đề từ máy chủ.',
        )}
        actionLabel="Thử lại"
        onAction={() => {
          void refetchTopic();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Topic Detail"
        title={topic?.name ?? 'Đang mở chủ đề...'}
        description={
          topic?.description ??
          'Trang này lấy chi tiết chủ đề và danh sách từ vựng theo phân trang trực tiếp từ API.'
        }
        actions={
          <Link to="/student/topics">
            <HandDrawnButton variant="secondary">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Quay lại chủ đề
            </HandDrawnButton>
          </Link>
        }
        meta={
          <StickyNote className="rotate-0" tone="green">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Trang hiện tại
            </p>
            <p className="mt-2 text-3xl font-black">{page}</p>
          </StickyNote>
        }
      />

      <PaperCard className="space-y-4 bg-white/90">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Tổng quan chủ đề
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {topic?.level ? (
                <StickyNote className="rotate-0" tone="yellow">
                  <span className="text-sm font-semibold text-[color:var(--ink)]">
                    Level {topic.level}
                  </span>
                </StickyNote>
              ) : null}
              <span className="rounded-full bg-[color:var(--paper-alt)] px-4 py-2 text-sm font-semibold text-[color:var(--ink)]/72">
                {vocabularyList?.pagination.totalItems ?? 0} từ vựng
              </span>
            </div>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-[color:var(--blue)]/50">
            <BookCopy className="h-6 w-6 text-[color:var(--ink)]" />
          </div>
        </div>
      </PaperCard>

      {isTopicLoading || isVocabularyLoading ? (
        <PaperCard className="min-h-72">
          <LoadingState label="Đang tải từ vựng của chủ đề..." />
        </PaperCard>
      ) : vocabularyError ? (
        <ErrorState
          title="Không tải được danh sách từ vựng"
          description={getApiErrorMessage(
            vocabularyError,
            'Không thể lấy danh sách từ vựng thuộc chủ đề này.',
          )}
          actionLabel="Tải lại"
          onAction={() => {
            void refetchVocabularies();
          }}
        />
      ) : vocabularyList && vocabularyList.items.length > 0 ? (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            {vocabularyList.items.map((vocabulary) => (
              <VocabularyCard
                key={vocabulary.id}
                href={`/student/vocabularies/${vocabulary.id}`}
                vocabulary={vocabulary}
              />
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[color:var(--ink)]/72">
              Trang {vocabularyList.pagination.page}/{vocabularyList.pagination.totalPages}
            </p>
            <div className="flex flex-wrap gap-3">
              <HandDrawnButton
                disabled={!vocabularyList.pagination.hasPreviousPage}
                onClick={() => {
                  setPage((previous) => Math.max(previous - 1, 1));
                }}
                variant="secondary"
              >
                Trang trước
              </HandDrawnButton>
              <HandDrawnButton
                disabled={!vocabularyList.pagination.hasNextPage}
                onClick={() => {
                  setPage((previous) => previous + 1);
                }}
              >
                Trang sau
              </HandDrawnButton>
            </div>
          </div>
        </>
      ) : (
        <EmptyState
          title="Chủ đề này chưa có từ vựng"
          description="Khi backend thêm dữ liệu vào chủ đề này, danh sách sẽ xuất hiện ngay tại đây."
        />
      )}
    </div>
  );
}
