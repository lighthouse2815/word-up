import { useState } from 'react';
import {
  BookOpenText,
  LoaderCircle,
  MessageCircleMore,
  Sparkles,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { StickyNote } from '../../components/common/StickyNote';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import {
  useGetPublicProfileQuery,
  useRespondFriendRequestMutation,
  useSendFriendRequestMutation,
} from '../../features/social/socialApi';
import type { SocialRelationshipStatus } from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';
import { formatDateTime, formatFullDate } from '../../utils/date';
import { formatPercent } from '../../utils/number';

function AvatarHero({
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
        className="h-28 w-28 rounded-full border-2 border-[color:var(--line)]/24 object-cover"
        src={avatarUrl}
      />
    );
  }

  return (
    <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[color:var(--yellow)]/72 text-4xl font-black text-[color:var(--ink)]">
      {fullName.charAt(0).toUpperCase()}
    </div>
  );
}

function getRelationshipLabel(status: SocialRelationshipStatus): string {
  switch (status) {
    case 'SELF':
      return 'Chính bạn';
    case 'NONE':
      return 'Chưa kết bạn';
    case 'PENDING_SENT':
      return 'Bạn đã gửi lời mời';
    case 'PENDING_RECEIVED':
      return 'Đang chờ bạn phản hồi';
    case 'FRIENDS':
      return 'Đã là bạn bè';
    default:
      return status;
  }
}

export function PublicProfilePage() {
  const { id } = useParams();
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [busyConnectionId, setBusyConnectionId] = useState<string | null>(null);

  const {
    data: profile,
    error,
    isLoading,
    refetch,
  } = useGetPublicProfileQuery(id ?? '', {
    skip: !id,
  });
  const [sendFriendRequest] = useSendFriendRequestMutation();
  const [respondFriendRequest] = useRespondFriendRequestMutation();

  if (!id) {
    return (
      <ErrorState
        title="Thiếu user id"
        description="Không có user id để mở hồ sơ công khai."
      />
    );
  }

  const handleSendFriendRequest = async () => {
    try {
      setBusyUserId(id);
      await sendFriendRequest(id).unwrap();
      toast.success('Đã gửi lời mời kết bạn.');
    } catch (submitError) {
      toast.error(getApiErrorMessage(submitError, 'Không gửi được lời mời kết bạn.'));
    } finally {
      setBusyUserId(null);
    }
  };

  const handleRespondRequest = async (action: 'ACCEPT' | 'DECLINE') => {
    if (!profile?.relationship.connectionId) {
      return;
    }

    try {
      setBusyConnectionId(profile.relationship.connectionId);
      await respondFriendRequest({
        connectionId: profile.relationship.connectionId,
        action,
      }).unwrap();
      toast.success(action === 'ACCEPT' ? 'Đã chấp nhận kết bạn.' : 'Đã từ chối lời mời.');
    } catch (submitError) {
      toast.error(getApiErrorMessage(submitError, 'Không cập nhật được lời mời.'));
    } finally {
      setBusyConnectionId(null);
    }
  };

  if (isLoading && !profile) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang tải hồ sơ công khai..." />
      </PaperCard>
    );
  }

  if (error || !profile) {
    return (
      <ErrorState
        title="Không tải được hồ sơ"
        description={getApiErrorMessage(error, 'Không lấy được hồ sơ công khai của user.')}
        actionLabel="Thử lại"
        onAction={() => {
          void refetch();
        }}
      />
    );
  }

  const relationship = profile.relationship;
  const stats = [
    { label: 'Từ đã học', value: profile.stats.totalLearnedWords },
    { label: 'Đã nhớ', value: profile.stats.rememberedWords },
    { label: 'Yêu thích', value: profile.stats.favoriteWords },
    { label: 'Thành tích', value: profile.stats.achievementCount },
    { label: 'Quiz đã làm', value: profile.stats.quizAttempts },
    { label: 'Ngày học', value: profile.stats.studyDays },
  ];

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Hồ sơ công khai"
        title={`Hồ sơ công khai của ${profile.user.fullName}`}
        description="Trang này ẩn email và tập trung vào những chỉ số học tập có thể chia sẻ: XP, streak, topic progress và các thành tích mới nhất."
        actions={
          <>
            <Link
              className="inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-[color:var(--surface-strong)] px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-button)] transition hover:-translate-y-0.5"
              to="/student/community"
            >
              Quay lại cộng đồng
            </Link>

            {relationship.status === 'SELF' ? (
              <Link
                className="inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-[color:var(--yellow)] px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-button)] transition hover:-translate-y-0.5"
                to="/student/profile"
              >
                Chỉnh sửa hồ sơ riêng
              </Link>
            ) : null}

            {relationship.status === 'NONE' ? (
              <HandDrawnButton disabled={busyUserId === id} onClick={handleSendFriendRequest}>
                {busyUserId === id ? (
                  <>
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    Đang gửi lời mời
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Kết bạn
                  </>
                )}
              </HandDrawnButton>
            ) : null}

            {relationship.status === 'PENDING_SENT' ? (
              <HandDrawnButton disabled variant="secondary">
                Đã gửi lời mời
              </HandDrawnButton>
            ) : null}

            {relationship.status === 'PENDING_RECEIVED' ? (
              <>
                <HandDrawnButton
                  disabled={busyConnectionId === relationship.connectionId}
                  onClick={() => {
                    void handleRespondRequest('ACCEPT');
                  }}
                  variant="accent"
                >
                  Chấp nhận
                </HandDrawnButton>
                <HandDrawnButton
                  disabled={busyConnectionId === relationship.connectionId}
                  onClick={() => {
                    void handleRespondRequest('DECLINE');
                  }}
                  variant="secondary"
                >
                  Từ chối
                </HandDrawnButton>
              </>
            ) : null}

            {relationship.status === 'FRIENDS' ? (
              <Link
                className="inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-[color:var(--blue)]/36 px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-button)] transition hover:-translate-y-0.5"
                to={`/student/chat?friend=${profile.user.id}`}
              >
                <MessageCircleMore className="mr-2 h-4 w-4" />
                Chat riêng
              </Link>
            ) : null}
          </>
        }
        meta={
          <StickyNote className="rotate-0" tone="blue">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Tổng XP
            </p>
            <p className="mt-2 text-3xl font-black">{profile.user.totalXp}</p>
          </StickyNote>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <PaperCard className="space-y-6 bg-white/92">
          <div className="flex flex-col gap-5 md:flex-row md:items-center">
            <AvatarHero avatarUrl={profile.user.avatarUrl} fullName={profile.user.fullName} />
            <div>
              <h2 className="text-3xl font-black">{profile.user.fullName}</h2>
              <p className="mt-2 text-sm text-[color:var(--ink)]/72">
                Level {profile.user.level ?? 'A1'} · Streak {profile.user.currentStreak} · tham
                gia {formatFullDate(profile.user.createdAt)}
              </p>
              <p className="mt-2 text-sm text-[color:var(--ink)]/58">
                Quan hệ hiện tại: {getRelationshipLabel(relationship.status)}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-[24px] bg-[color:var(--paper)]/78 px-4 py-4"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                  {stat.label}
                </p>
                <p className="mt-3 text-3xl font-black">{stat.value}</p>
              </div>
            ))}
          </div>
        </PaperCard>

        <PaperCard className="space-y-4 bg-white/90">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Tóm tắt
            </p>
            <h2 className="mt-2 text-2xl font-black">Thông tin nhanh</h2>
          </div>

          <div className="rounded-[24px] bg-[color:var(--paper)]/78 px-4 py-4">
            <p className="text-sm font-semibold text-[color:var(--ink)]">Tổng XP</p>
            <p className="mt-2 text-3xl font-black">{profile.user.totalXp}</p>
          </div>

          <div className="rounded-[24px] bg-[color:var(--paper)]/78 px-4 py-4">
            <p className="text-sm font-semibold text-[color:var(--ink)]">Streak hiện tại</p>
            <p className="mt-2 text-3xl font-black">{profile.user.currentStreak}</p>
          </div>

          <div className="rounded-[24px] bg-[color:var(--paper)]/78 px-4 py-4">
            <p className="text-sm font-semibold text-[color:var(--ink)]">Vào hệ thống từ</p>
            <p className="mt-2 text-sm leading-7 text-[color:var(--ink)]/72">
              {formatFullDate(profile.user.createdAt)}
            </p>
          </div>
        </PaperCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <PaperCard className="space-y-5 bg-white/92">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-[color:var(--ink)]/56" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                Thành tích gần đây
              </p>
              <h2 className="mt-2 text-2xl font-black">Thành tích mới nhất</h2>
            </div>
          </div>

          {profile.recentAchievements.length > 0 ? (
            <div className="space-y-3">
              {profile.recentAchievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className="rounded-[24px] bg-[color:var(--paper)]/78 px-4 py-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-[color:var(--yellow)]/68">
                      <Trophy className="h-5 w-5 text-[color:var(--ink)]" />
                    </div>
                    <div>
                      <p className="font-black text-[color:var(--ink)]">{achievement.name}</p>
                      <p className="mt-1 text-sm text-[color:var(--ink)]/68">
                        Nhận lúc {formatDateTime(achievement.earnedAt)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Chưa có thành tích nào"
              description="Khi user mở khóa achievement, danh sách này sẽ cập nhật ngay."
            />
          )}
        </PaperCard>

        <PaperCard className="space-y-5 bg-white/90">
          <div className="flex items-center gap-3">
            <BookOpenText className="h-5 w-5 text-[color:var(--ink)]/56" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                Chủ đề nổi bật
              </p>
              <h2 className="mt-2 text-2xl font-black">Chủ đề học tốt nhất</h2>
            </div>
          </div>

          {profile.topTopics.length > 0 ? (
            <div className="space-y-3">
              {profile.topTopics.map((topic) => (
                <div
                  key={topic.topicId}
                  className="rounded-[24px] bg-[color:var(--paper)]/78 px-4 py-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-black text-[color:var(--ink)]">{topic.topicName}</p>
                      <p className="mt-1 text-sm text-[color:var(--ink)]/68">
                        {topic.learnedWords}/{topic.totalWords} từ đã học
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[color:var(--ink)]">
                      {formatPercent(topic.percent, 1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Chưa có topic nào nổi bật"
              description="Khi user bắt đầu học và có progress theo topic, phần này sẽ tự hiện."
            />
          )}
        </PaperCard>
      </div>
    </div>
  );
}
