import { Crown, Medal, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';

import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { StickyNote } from '../../components/common/StickyNote';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { useGetLeaderboardQuery } from '../../features/progress/progressApi';
import { getApiErrorMessage } from '../../utils/api-error';

function AvatarMedal({
  fullName,
  avatarUrl,
}: {
  fullName: string;
  avatarUrl: string | null;
}) {
  if (avatarUrl) {
    return (
      <img
        alt={fullName}
        className="h-16 w-16 rounded-full border-2 border-[color:var(--line)]/24 object-cover"
        src={avatarUrl}
      />
    );
  }

  return (
    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[color:var(--yellow)]/72 text-xl font-black text-[color:var(--ink)]">
      {fullName.charAt(0).toUpperCase()}
    </div>
  );
}

export function LeaderboardPage() {
  const {
    data,
    error,
    isLoading,
    refetch,
  } = useGetLeaderboardQuery({
    limit: 20,
  });

  if (isLoading && !data) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang tải leaderboard..." />
      </PaperCard>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Không tải được leaderboard"
        description={getApiErrorMessage(error, 'Không lấy được bảng xếp hạng hiện tại.')}
        actionLabel="Thử lại"
        onAction={() => {
          void refetch();
        }}
      />
    );
  }

  const topThree = data.leaderboard.slice(0, 3);

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Bảng xếp hạng"
        title="Bảng xếp hạng XP của học viên WordUp"
        description="BXH được sắp xếp theo total XP, sau đó đến current streak và ngày tạo tài khoản. Trang này cũng trả về hạng của bạn ngay cả khi bạn không nằm trong top 20."
        actions={
          <>
            <Link
              className="inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-[color:var(--surface-strong)] px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-button)] transition hover:-translate-y-0.5"
              to="/student/community"
            >
              Về cộng đồng
            </Link>
            <Link
              className="inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-[color:var(--yellow)] px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-button)] transition hover:-translate-y-0.5"
              to="/student/chat"
            >
              Mở chat
            </Link>
          </>
        }
        meta={
          <StickyNote className="rotate-0" tone="yellow">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Hạng của bạn
            </p>
            <p className="mt-2 text-3xl font-black">{data.currentUser?.rank ?? '--'}</p>
          </StickyNote>
        }
      />

      {topThree.length > 0 ? (
        <div className="grid gap-5 lg:grid-cols-3">
          {topThree.map((entry, index) => (
            <PaperCard
              key={entry.id}
              className={`space-y-4 ${
                index === 0 ? 'bg-[linear-gradient(180deg,#fff7da_0%,#fff1bc_100%)]' : 'bg-white/92'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-white/88">
                  {index === 0 ? (
                    <Crown className="h-6 w-6 text-[color:var(--ink)]" />
                  ) : (
                    <Medal className="h-6 w-6 text-[color:var(--ink)]" />
                  )}
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[color:var(--ink)]">
                  Hạng #{entry.rank}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <AvatarMedal avatarUrl={entry.avatarUrl} fullName={entry.fullName} />
                <div className="min-w-0">
                  <p className="truncate text-xl font-black text-[color:var(--ink)]">
                    {entry.fullName}
                  </p>
                  <p className="mt-1 text-sm text-[color:var(--ink)]/68">
                    Level {entry.level ?? 'A1'} · Streak {entry.currentStreak}
                  </p>
                </div>
              </div>

              <div className="rounded-[24px] bg-white/82 px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                  Tổng XP
                </p>
                <p className="mt-2 text-3xl font-black">{entry.totalXp}</p>
              </div>

              <Link
                className="inline-flex items-center justify-center rounded-full border border-[color:var(--line)]/26 bg-white/90 px-4 py-2 text-sm font-semibold text-[color:var(--ink)] transition hover:-translate-y-0.5"
                to={`/student/community/${entry.id}`}
              >
                Xem hồ sơ
              </Link>
            </PaperCard>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Chưa có dữ liệu xếp hạng"
          description="Khi có student tích lũy XP và streak, bảng xếp hạng sẽ hiện ở đây."
        />
      )}

      <PaperCard className="space-y-5 bg-white/92">
        <div className="flex items-center gap-3">
          <Trophy className="h-5 w-5 text-[color:var(--ink)]/56" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Xếp hạng đầy đủ
            </p>
            <h2 className="mt-2 text-2xl font-black">Top 20 học viên</h2>
          </div>
        </div>

        {data.leaderboard.length > 0 ? (
          <div className="space-y-3">
            {data.leaderboard.map((entry) => (
              <div
                key={entry.id}
                className={`rounded-[24px] border px-4 py-4 ${
                  entry.isCurrentUser
                    ? 'border-[color:var(--line)]/28 bg-[color:var(--blue)]/20'
                    : 'border-[color:var(--line)]/18 bg-[color:var(--paper)]/78'
                }`}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-white/88 text-lg font-black text-[color:var(--ink)]">
                      {entry.rank}
                    </div>
                    <AvatarMedal avatarUrl={entry.avatarUrl} fullName={entry.fullName} />
                    <div className="min-w-0">
                      <p className="truncate text-lg font-black text-[color:var(--ink)]">
                        {entry.fullName}
                        {entry.isCurrentUser ? ' (Bạn)' : ''}
                      </p>
                      <p className="mt-1 text-sm text-[color:var(--ink)]/68">
                        Level {entry.level ?? 'A1'} · Streak {entry.currentStreak}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                        XP
                      </p>
                      <p className="mt-1 text-2xl font-black">{entry.totalXp}</p>
                    </div>
                    <Link
                      className="inline-flex items-center justify-center rounded-full border border-[color:var(--line)]/26 bg-white/90 px-4 py-2 text-sm font-semibold text-[color:var(--ink)] transition hover:-translate-y-0.5"
                      to={`/student/community/${entry.id}`}
                    >
                      Xem hồ sơ
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="BXH đang trống"
            description="Hãy học thêm, làm quiz và chơi game để tạo dữ liệu xếp hạng đầu tiên."
          />
        )}
      </PaperCard>
    </div>
  );
}
