import { useDeferredValue, useState } from 'react';
import {
  LoaderCircle,
  MessageCircleMore,
  Search,
  Trophy,
  UserPlus,
  UsersRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { StickyNote } from '../../components/common/StickyNote';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import {
  useGetFriendRequestsQuery,
  useGetFriendsQuery,
  useRespondFriendRequestMutation,
  useSearchSocialUsersQuery,
  useSendFriendRequestMutation,
} from '../../features/social/socialApi';
import { getApiErrorMessage } from '../../utils/api-error';
import { formatDateTime, formatFullDate } from '../../utils/date';

const searchInputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/28 bg-white/92 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/42 focus:ring-4 focus:ring-[color:var(--blue)]/28';

function AvatarBadge({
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
        className="h-14 w-14 rounded-full border-2 border-[color:var(--line)]/24 object-cover"
        src={avatarUrl}
      />
    );
  }

  return (
    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[color:var(--yellow)]/72 text-lg font-black text-[color:var(--ink)]">
      {fullName.charAt(0).toUpperCase()}
    </div>
  );
}

export function CommunityPage() {
  const [keyword, setKeyword] = useState('');
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [busyConnectionId, setBusyConnectionId] = useState<string | null>(null);
  const deferredKeyword = useDeferredValue(keyword.trim());

  const {
    data: users = [],
    error: usersError,
    isLoading: isUsersLoading,
    isFetching: isUsersFetching,
    refetch: refetchUsers,
  } = useSearchSocialUsersQuery({
    keyword: deferredKeyword || undefined,
    limit: 12,
  });
  const { data: friends = [], isLoading: isFriendsLoading } = useGetFriendsQuery();
  const {
    data: requests,
    error: requestsError,
    isLoading: isRequestsLoading,
    refetch: refetchRequests,
  } = useGetFriendRequestsQuery();
  const [sendFriendRequest] = useSendFriendRequestMutation();
  const [respondFriendRequest] = useRespondFriendRequestMutation();

  const incomingRequests = requests?.incoming ?? [];
  const outgoingRequests = requests?.outgoing ?? [];

  const handleSendFriendRequest = async (targetUserId: string) => {
    try {
      setBusyUserId(targetUserId);
      await sendFriendRequest(targetUserId).unwrap();
      toast.success('Đã gửi lời mời kết bạn.');
    } catch (submitError) {
      toast.error(getApiErrorMessage(submitError, 'Không gửi được lời mời kết bạn.'));
    } finally {
      setBusyUserId(null);
    }
  };

  const handleRespondRequest = async (
    connectionId: string,
    action: 'ACCEPT' | 'DECLINE',
  ) => {
    try {
      setBusyConnectionId(connectionId);
      await respondFriendRequest({
        connectionId,
        action,
      }).unwrap();
      toast.success(action === 'ACCEPT' ? 'Đã chấp nhận kết bạn.' : 'Đã từ chối lời mời.');
    } catch (submitError) {
      toast.error(getApiErrorMessage(submitError, 'Không cập nhật được lời mời kết bạn.'));
    } finally {
      setBusyConnectionId(null);
    }
  };

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Cộng đồng"
        title="Tìm bạn học, xem hồ sơ công khai và mở chat riêng"
        description="Trang này gọi user search, friend requests và friends list từ social API thật. Bạn có thể vào hồ sơ của người khác, gửi lời mời kết bạn và nhảy thẳng sang chat."
        actions={
          <>
            <Link
              className="inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-[color:var(--surface-strong)] px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-button)] transition hover:-translate-y-0.5"
              to="/student/chat"
            >
              <MessageCircleMore className="mr-2 h-4 w-4" />
              Mở chat
            </Link>
            <Link
              className="inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-[color:var(--yellow)] px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-button)] transition hover:-translate-y-0.5"
              to="/student/leaderboard"
            >
              <Trophy className="mr-2 h-4 w-4" />
              Xem bảng xếp hạng
            </Link>
          </>
        }
        meta={
          <StickyNote className="rotate-0" tone="green">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Bạn bè hiện có
            </p>
            <p className="mt-2 text-3xl font-black">{friends.length}</p>
          </StickyNote>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_420px]">
        <PaperCard className="space-y-5 bg-white/92">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                Khám phá học viên
              </p>
              <h2 className="mt-2 text-2xl font-black">Người học nổi bật</h2>
            </div>

            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--ink)]/48" />
              <input
                className={searchInputClassName}
                onChange={(event) => {
                  setKeyword(event.target.value);
                }}
                placeholder="Tìm theo tên hoặc email..."
                value={keyword}
              />
            </div>
          </div>

          {usersError && users.length === 0 ? (
            <ErrorState
              title="Không tải được danh sách cộng đồng"
              description={getApiErrorMessage(usersError, 'Không lấy được user để kết bạn.')}
              actionLabel="Thử lại"
              onAction={() => {
                void refetchUsers();
              }}
            />
          ) : isUsersLoading && users.length === 0 ? (
            <LoadingState label="Đang tìm người học phù hợp..." />
          ) : users.length > 0 ? (
            <div className="space-y-4">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="rounded-[26px] border border-[color:var(--line)]/22 bg-[color:var(--paper)]/74 p-4"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <Link
                      className="flex min-w-0 items-center gap-4"
                      to={`/student/community/${user.id}`}
                    >
                      <AvatarBadge avatarUrl={user.avatarUrl} fullName={user.fullName} />
                      <div className="min-w-0">
                        <p className="truncate text-lg font-black text-[color:var(--ink)]">
                          {user.fullName}
                        </p>
                        <p className="mt-1 text-sm text-[color:var(--ink)]/68">
                          Level {user.level ?? 'A1'} · {user.totalXp} XP · Streak{' '}
                          {user.currentStreak}
                        </p>
                        <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[color:var(--ink)]/48">
                          Tham gia {formatFullDate(user.createdAt)}
                        </p>
                      </div>
                    </Link>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        className="inline-flex items-center justify-center rounded-full border border-[color:var(--line)]/26 bg-white/90 px-4 py-2 text-sm font-semibold text-[color:var(--ink)] transition hover:-translate-y-0.5"
                        to={`/student/community/${user.id}`}
                      >
                        Xem hồ sơ
                      </Link>

                      {user.relationship.status === 'NONE' ? (
                        <HandDrawnButton
                          disabled={busyUserId === user.id}
                          onClick={() => {
                            void handleSendFriendRequest(user.id);
                          }}
                          size="compact"
                        >
                          {busyUserId === user.id ? (
                            <>
                              <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                              Đang gửi
                            </>
                          ) : (
                            <>
                              <UserPlus className="mr-2 h-4 w-4" />
                              Kết bạn
                            </>
                          )}
                        </HandDrawnButton>
                      ) : null}

                      {user.relationship.status === 'PENDING_SENT' ? (
                        <HandDrawnButton disabled size="compact" variant="secondary">
                          Đã gửi lời mời
                        </HandDrawnButton>
                      ) : null}

                      {user.relationship.status === 'PENDING_RECEIVED' &&
                      user.relationship.connectionId ? (
                        <>
                          <HandDrawnButton
                            disabled={busyConnectionId === user.relationship.connectionId}
                            onClick={() => {
                              void handleRespondRequest(
                                user.relationship.connectionId!,
                                'ACCEPT',
                              );
                            }}
                            size="compact"
                            variant="accent"
                          >
                            Chấp nhận
                          </HandDrawnButton>
                          <HandDrawnButton
                            disabled={busyConnectionId === user.relationship.connectionId}
                            onClick={() => {
                              void handleRespondRequest(
                                user.relationship.connectionId!,
                                'DECLINE',
                              );
                            }}
                            size="compact"
                            variant="secondary"
                          >
                            Từ chối
                          </HandDrawnButton>
                        </>
                      ) : null}

                      {user.relationship.status === 'FRIENDS' ? (
                        <Link
                          className="inline-flex items-center justify-center rounded-full border border-[color:var(--line)]/26 bg-[color:var(--blue)]/36 px-4 py-2 text-sm font-semibold text-[color:var(--ink)] transition hover:-translate-y-0.5"
                          to={`/student/chat?friend=${user.id}`}
                        >
                          Chat riêng
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Chưa tìm thấy ai"
              description="Thử tìm bằng tên hoặc email khác, hoặc tạo thêm tài khoản student để test tính năng kết bạn."
            />
          )}

          {isUsersFetching && users.length > 0 ? (
            <p className="text-sm text-[color:var(--ink)]/58">Đang làm mới danh sách...</p>
          ) : null}
        </PaperCard>

        <div className="space-y-6">
          <PaperCard className="space-y-4 bg-white/92">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                  Lời mời đến
                </p>
                <h2 className="mt-2 text-xl font-black">Lời mời đang chờ</h2>
              </div>
              <StickyNote className="rotate-0" tone="pink">
                <p className="text-xl font-black">{incomingRequests.length}</p>
              </StickyNote>
            </div>

            {requestsError ? (
              <ErrorState
                title="Không tải được lời mời kết bạn"
                description={getApiErrorMessage(
                  requestsError,
                  'Không lấy được danh sách lời mời.',
                )}
                actionLabel="Thử lại"
                onAction={() => {
                  void refetchRequests();
                }}
              />
            ) : isRequestsLoading ? (
              <LoadingState label="Đang tải lời mời kết bạn..." />
            ) : incomingRequests.length > 0 ? (
              <div className="space-y-3">
                {incomingRequests.map((request) => (
                  <div
                    key={request.connectionId}
                    className="rounded-[24px] bg-[color:var(--paper)]/78 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <AvatarBadge
                        avatarUrl={request.user.avatarUrl}
                        fullName={request.user.fullName}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-black">{request.user.fullName}</p>
                        <p className="text-sm text-[color:var(--ink)]/68">
                          {request.user.totalXp} XP · Streak {request.user.currentStreak}
                        </p>
                        <p className="text-xs text-[color:var(--ink)]/48">
                          {formatDateTime(request.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <HandDrawnButton
                        disabled={busyConnectionId === request.connectionId}
                        onClick={() => {
                          void handleRespondRequest(request.connectionId, 'ACCEPT');
                        }}
                        size="compact"
                        variant="accent"
                      >
                        Chấp nhận
                      </HandDrawnButton>
                      <HandDrawnButton
                        disabled={busyConnectionId === request.connectionId}
                        onClick={() => {
                          void handleRespondRequest(request.connectionId, 'DECLINE');
                        }}
                        size="compact"
                        variant="secondary"
                      >
                        Từ chối
                      </HandDrawnButton>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Không có lời mời nào"
                description="Khi có ai gửi lời mời kết bạn, danh sách này sẽ hiện ở đây."
              />
            )}
          </PaperCard>

          <PaperCard className="space-y-4 bg-white/90">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                Đã gửi
              </p>
              <h2 className="mt-2 text-xl font-black">Bạn đã gửi</h2>
            </div>

            {isRequestsLoading ? (
              <LoadingState label="Đang tải lời mời đã gửi..." />
            ) : outgoingRequests.length > 0 ? (
              <div className="space-y-3">
                {outgoingRequests.map((request) => (
                  <div
                    key={request.connectionId}
                    className="rounded-[24px] bg-[color:var(--paper)]/78 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <AvatarBadge
                        avatarUrl={request.user.avatarUrl}
                        fullName={request.user.fullName}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-black">{request.user.fullName}</p>
                        <p className="text-sm text-[color:var(--ink)]/68">
                          Chờ phản hồi từ {formatDateTime(request.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Chưa gửi lời mời nào"
                description="Chọn một user ở cột bên trái để bắt đầu mở rộng mạng lưới bạn học."
              />
            )}
          </PaperCard>

          <PaperCard className="space-y-4 bg-white/92">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                  Bạn bè
                </p>
                <h2 className="mt-2 text-xl font-black">Bạn học của bạn</h2>
              </div>
              <UsersRound className="h-6 w-6 text-[color:var(--ink)]/56" />
            </div>

            {isFriendsLoading ? (
              <LoadingState label="Đang tải danh sách bạn..." />
            ) : friends.length > 0 ? (
              <div className="space-y-3">
                {friends.map((friend) => (
                  <div
                    key={friend.connectionId}
                    className="rounded-[24px] bg-[color:var(--paper)]/78 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <AvatarBadge
                        avatarUrl={friend.user.avatarUrl}
                        fullName={friend.user.fullName}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-black">{friend.user.fullName}</p>
                        <p className="text-sm text-[color:var(--ink)]/68">
                          Level {friend.user.level ?? 'A1'} · {friend.user.totalXp} XP
                        </p>
                        <p className="text-xs text-[color:var(--ink)]/48">
                          Bạn bè từ {formatFullDate(friend.friendsSince)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link
                        className="inline-flex items-center justify-center rounded-full border border-[color:var(--line)]/26 bg-white/90 px-4 py-2 text-sm font-semibold text-[color:var(--ink)] transition hover:-translate-y-0.5"
                        to={`/student/community/${friend.user.id}`}
                      >
                        Xem hồ sơ
                      </Link>
                      <Link
                        className="inline-flex items-center justify-center rounded-full border border-[color:var(--line)]/26 bg-[color:var(--blue)]/36 px-4 py-2 text-sm font-semibold text-[color:var(--ink)] transition hover:-translate-y-0.5"
                        to={`/student/chat?friend=${friend.user.id}`}
                      >
                        Chat riêng
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Chưa có bạn học nào"
                description="Gửi lời mời kết bạn để mở private chat và xem profile nhau."
              />
            )}
          </PaperCard>
        </div>
      </div>
    </div>
  );
}
