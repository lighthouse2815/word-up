import { useState, type FormEvent } from 'react';
import { LoaderCircle, MessageCircleMore, Send, UsersRound } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

import { useAppSelector } from '../../app/hooks';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { StickyNote } from '../../components/common/StickyNote';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import {
  useGetDirectMessagesQuery,
  useGetFriendsQuery,
  useGetWorldChatMessagesQuery,
  useSendDirectMessageMutation,
  useSendWorldChatMessageMutation,
} from '../../features/social/socialApi';
import { getApiErrorMessage } from '../../utils/api-error';
import { formatDateTime, formatFullDate } from '../../utils/date';

const messageInputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/28 bg-white/92 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/42 focus:ring-4 focus:ring-[color:var(--blue)]/28';

function AvatarChip({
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
        className="h-12 w-12 rounded-full border-2 border-[color:var(--line)]/24 object-cover"
        src={avatarUrl}
      />
    );
  }

  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[color:var(--yellow)]/72 text-base font-black text-[color:var(--ink)]">
      {fullName.charAt(0).toUpperCase()}
    </div>
  );
}

export function ChatPage() {
  const authUser = useAppSelector((state) => state.auth.user);
  const [message, setMessage] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedFriendId = searchParams.get('friend');

  const {
    data: friends = [],
    error: friendsError,
    isLoading: isFriendsLoading,
    refetch: refetchFriends,
  } = useGetFriendsQuery();
  const activeFriendEntry =
    friends.find((friend) => friend.user.id === selectedFriendId) ?? null;
  const activeFriendId = activeFriendEntry?.user.id ?? null;

  const {
    data: worldMessages = [],
    error: worldError,
    isLoading: isWorldLoading,
  } = useGetWorldChatMessagesQuery(
    { limit: 40 },
    {
      pollingInterval: 5000,
    },
  );
  const {
    data: directConversation,
    error: directError,
    isLoading: isDirectLoading,
  } = useGetDirectMessagesQuery(
    {
      friendId: activeFriendId ?? '',
      limit: 40,
    },
    {
      skip: !activeFriendId,
      pollingInterval: 5000,
    },
  );
  const [sendWorldChatMessage, { isLoading: isSendingWorld }] =
    useSendWorldChatMessageMutation();
  const [sendDirectMessage, { isLoading: isSendingDirect }] =
    useSendDirectMessageMutation();

  const isWorldRoom = !activeFriendId;
  const isSending = isWorldRoom ? isSendingWorld : isSendingDirect;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!message.trim()) {
      return;
    }

    try {
      if (isWorldRoom) {
        await sendWorldChatMessage({
          message: message.trim(),
        }).unwrap();
      } else if (activeFriendId) {
        await sendDirectMessage({
          friendId: activeFriendId,
          body: {
            message: message.trim(),
          },
        }).unwrap();
      }

      setMessage('');
    } catch (submitError) {
      toast.error(getApiErrorMessage(submitError, 'Không gửi được tin nhắn.'));
    }
  };

  const currentMessages = isWorldRoom
    ? worldMessages.map((messageEntry) => ({
        id: messageEntry.id,
        createdAt: messageEntry.createdAt,
        message: messageEntry.message,
        senderId: messageEntry.user.id,
        senderName: messageEntry.user.fullName,
        senderAvatarUrl: messageEntry.user.avatarUrl,
      }))
    : (directConversation?.messages ?? []).map((messageEntry) => ({
        id: messageEntry.id,
        createdAt: messageEntry.createdAt,
        message: messageEntry.message,
        senderId: messageEntry.senderId,
        senderName:
          messageEntry.senderId === authUser?.id
            ? authUser.fullName
            : directConversation?.friend.fullName ?? 'Bạn bè',
        senderAvatarUrl:
          messageEntry.senderId === authUser?.id
            ? authUser.avatarUrl
            : directConversation?.friend.avatarUrl ?? null,
      }));

  const currentError = isWorldRoom ? worldError : directError;
  const currentLoading = isWorldRoom ? isWorldLoading : isDirectLoading;
  const roomTitle = isWorldRoom
    ? 'Chat thế giới'
    : directConversation?.friend.fullName ?? activeFriendEntry?.user.fullName ?? 'Chat riêng';
  const roomDescription = isWorldRoom
    ? 'Phòng chat chung cho toàn bộ học viên.'
    : `Trò chuyện riêng với ${roomTitle}.`;

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Trò chuyện"
        title="Chat thế giới và chat riêng với bạn bè"
        description="MVP này dùng polling RTK Query để cập nhật tin nhắn mới. Private chat chỉ mở khi hai user đã là bạn bè, còn world chat mở cho tất cả user đã đăng nhập."
        actions={
          <>
            <Link
              className="inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-[color:var(--surface-strong)] px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-button)] transition hover:-translate-y-0.5"
              to="/student/community"
            >
              Mở cộng đồng
            </Link>
            <Link
              className="inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-[color:var(--yellow)] px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-button)] transition hover:-translate-y-0.5"
              to="/student/leaderboard"
            >
              Xem bảng xếp hạng
            </Link>
          </>
        }
        meta={
          <StickyNote className="rotate-0" tone="blue">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Bạn bè có thể chat
            </p>
            <p className="mt-2 text-3xl font-black">{friends.length}</p>
          </StickyNote>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <PaperCard className="space-y-4 bg-white/92">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Phòng chat
            </p>
            <h2 className="mt-2 text-2xl font-black">Chọn phòng chat</h2>
          </div>

          <button
            className={`w-full rounded-[24px] border p-4 text-left transition ${
              isWorldRoom
                ? 'border-[color:var(--line)]/26 bg-[color:var(--blue)]/24'
                : 'border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 hover:bg-white/88'
            }`}
            onClick={() => {
              setSearchParams({});
            }}
            type="button"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-[color:var(--yellow)]/68">
                <MessageCircleMore className="h-5 w-5 text-[color:var(--ink)]" />
              </div>
              <div>
                <p className="font-black text-[color:var(--ink)]">Chat thế giới</p>
                <p className="text-sm text-[color:var(--ink)]/68">
                  Toàn bộ học viên cùng tham gia
                </p>
              </div>
            </div>
          </button>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                Bạn bè
              </p>
              <UsersRound className="h-4 w-4 text-[color:var(--ink)]/56" />
            </div>

            {friendsError ? (
              <ErrorState
                title="Không tải được bạn bè"
                description={getApiErrorMessage(
                  friendsError,
                  'Không lấy được danh sách bạn để mở private chat.',
                )}
                actionLabel="Thử lại"
                onAction={() => {
                  void refetchFriends();
                }}
              />
            ) : isFriendsLoading ? (
              <LoadingState label="Đang tải danh sách bạn..." />
            ) : friends.length > 0 ? (
              <div className="space-y-3">
                {friends.map((friend) => {
                  const isActive = friend.user.id === activeFriendId;

                  return (
                    <button
                      key={friend.connectionId}
                      className={`w-full rounded-[24px] border p-4 text-left transition ${
                        isActive
                          ? 'border-[color:var(--line)]/26 bg-[color:var(--blue)]/24'
                          : 'border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 hover:bg-white/88'
                      }`}
                      onClick={() => {
                        setSearchParams({
                          friend: friend.user.id,
                        });
                      }}
                      type="button"
                    >
                      <div className="flex items-center gap-3">
                        <AvatarChip
                          avatarUrl={friend.user.avatarUrl}
                          fullName={friend.user.fullName}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-black text-[color:var(--ink)]">
                            {friend.user.fullName}
                          </p>
                          <p className="text-sm text-[color:var(--ink)]/68">
                            {friend.user.totalXp} XP · bạn bè từ{' '}
                            {formatFullDate(friend.friendsSince)}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="Chưa có bạn nào"
                description="Vào trang Community để kết bạn trước khi mở private chat."
              />
            )}
          </div>
        </PaperCard>

        <PaperCard className="flex min-h-[640px] flex-col bg-white/92">
          <div className="border-b border-[color:var(--line)]/18 pb-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Đang mở
            </p>
            <h2 className="mt-2 text-2xl font-black">{roomTitle}</h2>
            <p className="mt-2 text-sm text-[color:var(--ink)]/72">{roomDescription}</p>
          </div>

          {selectedFriendId && !activeFriendId ? (
            <div className="flex-1 py-6">
              <EmptyState
                title="Không tìm thấy bạn bè này"
                description="Link chat hiện tại không hợp lệ hoặc bạn đó không còn trong danh sách bạn bè."
              />
            </div>
          ) : currentError ? (
            <div className="flex-1 py-6">
              <ErrorState
                title="Không tải được tin nhắn"
                description={getApiErrorMessage(currentError, 'Không lấy được lịch sử chat.')}
              />
            </div>
          ) : currentLoading ? (
            <div className="flex-1 py-6">
              <LoadingState label="Đang tải lịch sử chat..." />
            </div>
          ) : currentMessages.length > 0 ? (
            <div className="flex-1 space-y-4 overflow-y-auto py-6">
              {currentMessages.map((messageEntry) => {
                const isMine = messageEntry.senderId === authUser?.id;

                return (
                  <div
                    key={messageEntry.id}
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-[26px] px-4 py-3 shadow-[var(--shadow-soft)] ${
                        isMine
                          ? 'bg-[color:var(--blue)]/28 text-[color:var(--ink)]'
                          : 'bg-[color:var(--paper)]/88 text-[color:var(--ink)]'
                      }`}
                    >
                      <div className="mb-2 flex items-center gap-3">
                        <AvatarChip
                          avatarUrl={messageEntry.senderAvatarUrl}
                          fullName={messageEntry.senderName}
                        />
                        <div>
                          <p className="text-sm font-black">{messageEntry.senderName}</p>
                          <p className="text-xs text-[color:var(--ink)]/56">
                            {formatDateTime(messageEntry.createdAt)}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm leading-7">{messageEntry.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 py-6">
              <EmptyState
                title="Chưa có tin nhắn nào"
                description={
                  isWorldRoom
                    ? 'Hãy gửi tin đầu tiên để mở room chat chung của WordUp.'
                    : 'Bắt đầu cuộc trò chuyện riêng với bạn học này.'
                }
              />
            </div>
          )}

          <form
            className="mt-4 border-t border-[color:var(--line)]/18 pt-4"
            onSubmit={handleSubmit}
          >
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                className={messageInputClassName}
                onChange={(event) => {
                  setMessage(event.target.value);
                }}
                placeholder={
                  isWorldRoom
                    ? 'Nhập tin nhắn cho chat thế giới...'
                    : 'Nhập tin nhắn riêng...'
                }
                value={message}
              />
              <HandDrawnButton disabled={isSending} type="submit">
                {isSending ? (
                  <>
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    Đang gửi
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Gửi
                  </>
                )}
              </HandDrawnButton>
            </div>
          </form>
        </PaperCard>
      </div>
    </div>
  );
}
