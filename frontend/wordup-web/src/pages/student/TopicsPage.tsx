import { BookOpenText, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import { useGetTopicsQuery } from '../../features/topics/topicsApi';
import { getApiErrorMessage } from '../../utils/api-error';

export function TopicsPage() {
  const {
    data: topics = [],
    error,
    isLoading,
    refetch,
  } = useGetTopicsQuery();

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Student Topics"
        title="Chọn chủ đề để học theo từng cuốn sổ nhỏ"
        description="Danh sách chủ đề được lấy trực tiếp từ API công khai. Mỗi thẻ giữ chất giấy pastel và dẫn thẳng tới danh sách từ vựng bên trong."
        meta={
          <StickyNote className="rotate-0" tone="yellow">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Chủ đề đang mở
            </p>
            <p className="mt-2 text-3xl font-black">{topics.length}</p>
          </StickyNote>
        }
      />

      {isLoading ? (
        <PaperCard className="min-h-72">
          <LoadingState label="Đang tải danh sách chủ đề..." />
        </PaperCard>
      ) : error ? (
        <ErrorState
          title="Chưa tải được chủ đề"
          description={getApiErrorMessage(
            error,
            'Không thể lấy danh sách chủ đề từ máy chủ lúc này.',
          )}
          actionLabel="Thử lại"
          onAction={() => {
            void refetch();
          }}
        />
      ) : topics.length === 0 ? (
        <EmptyState
          title="Chưa có chủ đề nào"
          description="Khi backend có dữ liệu chủ đề, khu vực này sẽ tự hiện đầy đủ các ô học tập."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {topics.map((topic, index) => (
            <Link key={topic.id} className="block h-full" to={`/student/topics/${topic.id}`}>
              <PaperCard className="flex h-full flex-col gap-5 overflow-hidden bg-white/92 p-0 transition-transform hover:-translate-y-1">
                <div
                  className="h-3 w-full"
                  style={{ backgroundColor: topic.color ?? 'var(--yellow)' }}
                />
                <div className="flex flex-1 flex-col gap-5 px-5 pb-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <StickyNote className="inline-flex rotate-0" tone="blue">
                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/68">
                          Topic {index + 1}
                        </span>
                      </StickyNote>
                      <div>
                        <h2 className="text-2xl font-black">{topic.name}</h2>
                        {topic.level ? (
                          <p className="mt-2 text-sm font-semibold text-[color:var(--ink)]/62">
                            Level {topic.level}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    {topic.iconUrl ? (
                      <img
                        alt={topic.name}
                        className="h-14 w-14 rounded-[18px] border border-[color:var(--line)]/22 object-cover"
                        src={topic.iconUrl}
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[color:var(--paper-alt)]/90">
                        <BookOpenText className="h-6 w-6 text-[color:var(--ink)]" />
                      </div>
                    )}
                  </div>

                  <p className="flex-1 text-sm leading-7 text-[color:var(--ink)]/74">
                    {topic.description ?? 'Chủ đề này đã sẵn sàng để bạn bắt đầu học từ mới.'}
                  </p>

                  <div className="flex items-center justify-between rounded-[22px] bg-[color:var(--paper)]/82 px-4 py-3 text-sm font-semibold text-[color:var(--ink)]">
                    <span>Mở danh sách từ vựng</span>
                    <ChevronRight className="h-4 w-4" />
                  </div>
                </div>
              </PaperCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
