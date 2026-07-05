import { Award } from 'lucide-react';

import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import { useGetAchievementsQuery } from '../../features/progress/progressApi';
import { getApiErrorMessage } from '../../utils/api-error';
import { formatDateTime } from '../../utils/date';

export function AchievementsPage() {
  const {
    data,
    error,
    isLoading,
    refetch,
  } = useGetAchievementsQuery();

  const achievements = data?.achievements ?? [];
  const earnedCount = achievements.filter((achievement) => achievement.isEarned).length;

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Student Achievements"
        title="Bộ sticker thành tích của hành trình học"
        description="Dữ liệu được lấy từ GET /progress/achievements. Mỗi badge cho biết đã đạt hay chưa đạt, và sẽ hiện thời điểm nhận nếu backend trả về earnedAt."
        meta={
          <StickyNote className="rotate-0" tone="yellow">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Đã đạt
            </p>
            <p className="mt-2 text-3xl font-black">
              {earnedCount}/{achievements.length}
            </p>
          </StickyNote>
        }
      />

      {isLoading ? (
        <PaperCard className="min-h-72">
          <LoadingState label="Đang tải achievements..." />
        </PaperCard>
      ) : error ? (
        <ErrorState
          title="Không tải được achievements"
          description={getApiErrorMessage(
            error,
            'Không thể lấy thành tích từ máy chủ.',
          )}
          actionLabel="Thử lại"
          onAction={() => {
            void refetch();
          }}
        />
      ) : achievements.length === 0 ? (
        <EmptyState
          title="Chưa có thành tích nào"
          description="Khi backend trả về danh sách achievement, các sticker sẽ hiện tại đây."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {achievements.map((achievement) => (
            <PaperCard
              key={achievement.id}
              className={`space-y-4 border-[color:var(--line)]/35 ${
                achievement.isEarned
                  ? 'bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,232,154,0.55))]'
                  : 'bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(247,237,218,0.72))] opacity-90'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-3">
                  <StickyNote
                    className="inline-flex rotate-0"
                    tone={achievement.isEarned ? 'green' : 'blue'}
                  >
                    <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
                      {achievement.isEarned ? 'Đã đạt' : 'Chưa đạt'}
                    </span>
                  </StickyNote>
                  <div>
                    <h2 className="text-2xl font-black">{achievement.name}</h2>
                    <p className="mt-2 text-sm leading-7 text-[color:var(--ink)]/72">
                      {achievement.description ?? 'Achievement này đang chờ backend bổ sung mô tả.'}
                    </p>
                  </div>
                </div>

                {achievement.iconUrl ? (
                  <img
                    alt={achievement.name}
                    className="h-14 w-14 rounded-[18px] object-cover"
                    src={achievement.iconUrl}
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-white/88">
                    <Award className="h-6 w-6 text-[color:var(--ink)]" />
                  </div>
                )}
              </div>

              <div className="rounded-[22px] bg-white/80 px-4 py-4 text-sm leading-7 text-[color:var(--ink)]/76">
                Điều kiện: {achievement.conditionType} - {achievement.conditionValue}
              </div>

              {achievement.earnedAt ? (
                <p className="text-sm font-semibold text-[color:var(--ink)]/72">
                  Nhận lúc: {formatDateTime(achievement.earnedAt)}
                </p>
              ) : (
                <p className="text-sm text-[color:var(--ink)]/62">
                  Chưa có thời điểm nhận.
                </p>
              )}
            </PaperCard>
          ))}
        </div>
      )}
    </div>
  );
}
