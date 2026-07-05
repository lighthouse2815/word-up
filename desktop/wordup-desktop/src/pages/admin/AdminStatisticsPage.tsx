import {
  BarChart3,
  BookOpenText,
  FileBadge2,
  Gamepad2,
  NotebookTabs,
  Users,
} from 'lucide-react';

import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { useGetStatisticsQuery } from '../../features/admin/adminApi';
import { getApiErrorMessage } from '../../utils/api-error';

const statDefinitions = [
  {
    key: 'totalUsers',
    label: 'Users',
    description: 'Số tài khoản hiện có trong hệ thống.',
    icon: Users,
  },
  {
    key: 'totalTopics',
    label: 'Topics',
    description: 'Tổng số chủ đề đang được backend trả về.',
    icon: NotebookTabs,
  },
  {
    key: 'totalVocabularies',
    label: 'Vocabularies',
    description: 'Số từ vựng hoạt động có thể dùng cho student.',
    icon: BookOpenText,
  },
  {
    key: 'totalQuizzes',
    label: 'Quizzes',
    description: 'Số quiz hiện có trong hệ thống.',
    icon: FileBadge2,
  },
  {
    key: 'totalGames',
    label: 'Games',
    description: 'Số matching game đang có.',
    icon: Gamepad2,
  },
  {
    key: 'totalStudyLogs',
    label: 'Study logs',
    description: 'Số log học tập đã được lưu.',
    icon: BarChart3,
  },
] as const;

export function AdminStatisticsPage() {
  const { data, error, isLoading, refetch } = useGetStatisticsQuery();

  if (isLoading && !data) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang tải thống kê chi tiết..." />
      </PaperCard>
    );
  }

  if (error && !data) {
    return (
      <ErrorState
        title="Không tải được thống kê admin"
        description={getApiErrorMessage(
          error,
          'Không thể lấy dữ liệu thống kê từ /admin/statistics.',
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
      <PaperCard className="space-y-4 bg-white/92">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/56">
          Admin Statistics
        </p>
        <h1 className="text-3xl font-black text-[color:var(--ink)]">
          Thống kê hệ thống ở dạng card và giải thích ngắn
        </h1>
        <p className="text-sm leading-7 text-[color:var(--ink)]/72">
          Trang này dùng cùng endpoint <code>/admin/statistics</code> với dashboard,
          nhưng trình bày kỹ hơn từng nhóm số liệu để tiện đối chiếu khi kiểm tra dữ
          liệu seed hoặc sau khi admin thao tác CRUD.
        </p>
      </PaperCard>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {statDefinitions.map((stat) => {
          const Icon = stat.icon;
          const value = data?.[stat.key] ?? 0;

          return (
            <PaperCard key={stat.key} className="space-y-3 bg-[color:var(--paper)]/84">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/56">
                  {stat.label}
                </p>
                <div className="rounded-[18px] bg-white/82 p-3">
                  <Icon className="h-5 w-5 text-[color:var(--ink)]" />
                </div>
              </div>
              <p className="text-4xl font-black text-[color:var(--ink)]">{value}</p>
              <p className="text-sm leading-7 text-[color:var(--ink)]/72">
                {stat.description}
              </p>
            </PaperCard>
          );
        })}
      </div>

      <PaperCard className="space-y-5 bg-white/90">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
            Explanation
          </p>
          <h2 className="mt-2 text-2xl font-black text-[color:var(--ink)]">
            Bảng diễn giải nhanh
          </h2>
        </div>

        <div className="overflow-hidden rounded-[24px] border border-[color:var(--line)]/18 bg-white/88">
          <div className="grid grid-cols-[140px_minmax(0,1fr)_100px] gap-4 border-b border-[color:var(--line)]/16 bg-[color:var(--paper)]/82 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink)]/56">
            <span>Nhóm</span>
            <span>Giải thích</span>
            <span>Giá trị</span>
          </div>
          {statDefinitions.map((stat) => (
            <div
              key={stat.key}
              className="grid grid-cols-[140px_minmax(0,1fr)_100px] gap-4 border-b border-[color:var(--line)]/12 px-4 py-4 text-sm leading-7 text-[color:var(--ink)]/82 last:border-b-0"
            >
              <span className="font-semibold text-[color:var(--ink)]">{stat.label}</span>
              <span>{stat.description}</span>
              <span className="font-bold text-[color:var(--ink)]">
                {data?.[stat.key] ?? 0}
              </span>
            </div>
          ))}
        </div>
      </PaperCard>
    </div>
  );
}
