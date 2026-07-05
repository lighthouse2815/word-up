import {
  BarChart3,
  BookCopy,
  BookOpenText,
  FileBadge2,
  Gamepad2,
  NotebookTabs,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { useGetStatisticsQuery } from '../../features/admin/adminApi';
import { getApiErrorMessage } from '../../utils/api-error';

const statCards = [
  {
    key: 'totalUsers',
    label: 'Người dùng',
    tone: 'bg-[color:var(--blue)]/36',
    icon: Users,
  },
  {
    key: 'totalTopics',
    label: 'Chủ đề',
    tone: 'bg-[color:var(--yellow)]/44',
    icon: NotebookTabs,
  },
  {
    key: 'totalVocabularies',
    label: 'Từ vựng',
    tone: 'bg-[color:var(--pink)]/38',
    icon: BookOpenText,
  },
  {
    key: 'totalQuizzes',
    label: 'Quiz',
    tone: 'bg-[color:var(--green)]/38',
    icon: FileBadge2,
  },
  {
    key: 'totalGames',
    label: 'Games',
    tone: 'bg-[color:var(--blue)]/26',
    icon: Gamepad2,
  },
  {
    key: 'totalStudyLogs',
    label: 'Study logs',
    tone: 'bg-[color:var(--yellow)]/32',
    icon: BarChart3,
  },
] as const;

const quickActions = [
  {
    to: '/admin/vocabularies',
    title: 'Quản lý từ vựng',
    description: 'Tạo, chỉnh sửa, lọc và soft delete các từ đang hoạt động.',
    icon: BookOpenText,
  },
  {
    to: '/admin/topics',
    title: 'Quản lý chủ đề',
    description: 'Sắp xếp topic, chỉnh màu, icon và trạng thái hiển thị.',
    icon: BookCopy,
  },
  {
    to: '/admin/quizzes',
    title: 'Quản lý quiz',
    description: 'Xem danh sách quiz hiện có và fallback rõ nếu thiếu CRUD backend.',
    icon: FileBadge2,
  },
  {
    to: '/admin/statistics',
    title: 'Xem thống kê',
    description: 'Mở trang thống kê chi tiết để đọc nhanh các số liệu hệ thống.',
    icon: BarChart3,
  },
] as const;

export function AdminDashboardPage() {
  const { data, error, isLoading, refetch } = useGetStatisticsQuery();

  if (isLoading && !data) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang tải thống kê admin..." />
      </PaperCard>
    );
  }

  if (error && !data) {
    return (
      <ErrorState
        title="Không tải được admin dashboard"
        description={getApiErrorMessage(
          error,
          'Không thể lấy /admin/statistics từ backend hiện tại.',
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
      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <PaperCard className="space-y-4 bg-white/92">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/56">
            Admin Dashboard
          </p>
          <div className="space-y-3">
            <h1 className="text-3xl font-black text-[color:var(--ink)]">
              Bảng điều khiển quản trị WordUp
            </h1>
            <p className="max-w-3xl text-sm leading-7 text-[color:var(--ink)]/72">
              Dashboard này đọc trực tiếp từ <code>/admin/statistics</code> để cho
              bạn một góc nhìn ngắn gọn về số người dùng, nội dung học và log hoạt
              động hiện có.
            </p>
          </div>
        </PaperCard>

        <PaperCard className="space-y-3 bg-[color:var(--paper)]/88">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
            Snapshot
          </p>
          <p className="text-4xl font-black text-[color:var(--ink)]">
            {data?.totalUsers ?? 0}
          </p>
          <p className="text-sm leading-7 text-[color:var(--ink)]/72">
            Tổng tài khoản hiện có trong hệ thống. Dùng khối quick actions bên dưới
            để đi nhanh tới topic, vocabulary, quiz và trang thống kê chi tiết.
          </p>
        </PaperCard>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          const value = data?.[card.key] ?? 0;

          return (
            <PaperCard key={card.key} className={`${card.tone} space-y-4`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/56">
                    {card.label}
                  </p>
                  <p className="mt-3 text-4xl font-black text-[color:var(--ink)]">
                    {value}
                  </p>
                </div>
                <div className="rounded-[18px] bg-white/80 p-3">
                  <Icon className="h-5 w-5 text-[color:var(--ink)]" />
                </div>
              </div>
            </PaperCard>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <PaperCard className="space-y-5 bg-white/92">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Quick actions
            </p>
            <h2 className="mt-2 text-2xl font-black text-[color:var(--ink)]">
              Đi nhanh đến các khu vực cần quản lý
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.to}
                  className="rounded-[24px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/74 px-5 py-5 transition hover:-translate-y-0.5 hover:bg-white"
                  to={action.to}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-[color:var(--ink)]">
                        {action.title}
                      </h3>
                      <p className="text-sm leading-7 text-[color:var(--ink)]/72">
                        {action.description}
                      </p>
                    </div>
                    <div className="rounded-[18px] bg-white/82 p-3">
                      <Icon className="h-5 w-5 text-[color:var(--ink)]" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </PaperCard>

        <PaperCard className="space-y-4 bg-white/88">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Statistics API
            </p>
            <h2 className="mt-2 text-2xl font-black text-[color:var(--ink)]">
              API đang dùng thật
            </h2>
          </div>
          <ul className="space-y-3 text-sm leading-7 text-[color:var(--ink)]/72">
            <li>
              <code>GET /admin/statistics</code> cấp dữ liệu cho dashboard này.
            </li>
            <li>
              Các route CRUD topic và vocabulary sẽ refetch khi mutation hoàn tất.
            </li>
            <li>
              Những khu vực chưa có backend admin riêng sẽ hiển thị fallback read-only
              rõ ràng ở từng trang.
            </li>
          </ul>
          <Link
            className="inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-white px-5 py-3 text-sm font-semibold text-[color:var(--ink)] transition-transform duration-150 hover:-translate-y-0.5"
            to="/admin/statistics"
          >
            Xem thống kê chi tiết
          </Link>
        </PaperCard>
      </section>
    </div>
  );
}
