import type {
  RespondFriendRequestRequest,
  SearchSocialUsersQueryParams,
  SendChatMessageRequest,
} from '../../types/requests';
import type {
  ApiResponse,
  CommunityUser,
  DirectChatConversation,
  DirectChatMessage,
  FriendListEntry,
  FriendRequestsResponse,
  PublicProfileResponse,
  SocialChatMessage,
} from '../../types/responses';
import { baseApi } from '../../services/baseApi';

export const socialApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    searchSocialUsers: builder.query<CommunityUser[], SearchSocialUsersQueryParams | void>({
      query: (params) => ({
        url: '/social/users',
        params: params ?? undefined,
      }),
      transformResponse: (response: ApiResponse<CommunityUser[]>) => response.data,
      providesTags: ['Social'],
    }),
    getPublicProfile: builder.query<PublicProfileResponse, string>({
      query: (userId) => `/social/profiles/${userId}`,
      transformResponse: (response: ApiResponse<PublicProfileResponse>) => response.data,
      providesTags: ['Social'],
    }),
    getFriends: builder.query<FriendListEntry[], void>({
      query: () => '/social/friends',
      transformResponse: (response: ApiResponse<FriendListEntry[]>) => response.data,
      providesTags: ['Social'],
    }),
    getFriendRequests: builder.query<FriendRequestsResponse, void>({
      query: () => '/social/friend-requests',
      transformResponse: (response: ApiResponse<FriendRequestsResponse>) => response.data,
      providesTags: ['Social'],
    }),
    sendFriendRequest: builder.mutation<
      {
        connectionId: string;
      },
      string
    >({
      query: (targetUserId) => ({
        url: `/social/friend-requests/${targetUserId}`,
        method: 'POST',
      }),
      transformResponse: (response: ApiResponse<{ connectionId: string }>) => response.data,
      invalidatesTags: ['Social'],
    }),
    respondFriendRequest: builder.mutation<
      {
        connectionId: string;
      },
      RespondFriendRequestRequest
    >({
      query: ({ connectionId, action }) => ({
        url: `/social/friend-requests/${connectionId}`,
        method: 'PATCH',
        body: {
          action,
        },
      }),
      transformResponse: (response: ApiResponse<{ connectionId: string }>) => response.data,
      invalidatesTags: ['Social'],
    }),
    getWorldChatMessages: builder.query<SocialChatMessage[], { limit?: number } | void>({
      query: (params) => ({
        url: '/social/chat/world',
        params: params ?? undefined,
      }),
      transformResponse: (response: ApiResponse<SocialChatMessage[]>) => response.data,
      providesTags: ['Social'],
    }),
    sendWorldChatMessage: builder.mutation<SocialChatMessage, SendChatMessageRequest>({
      query: (body) => ({
        url: '/social/chat/world',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<SocialChatMessage>) => response.data,
      invalidatesTags: ['Social'],
    }),
    getDirectMessages: builder.query<
      DirectChatConversation,
      { friendId: string; limit?: number }
    >({
      query: ({ friendId, limit }) => ({
        url: `/social/chat/direct/${friendId}`,
        params: limit ? { limit } : undefined,
      }),
      transformResponse: (response: ApiResponse<DirectChatConversation>) => response.data,
      providesTags: ['Social'],
    }),
    sendDirectMessage: builder.mutation<
      DirectChatMessage,
      { friendId: string; body: SendChatMessageRequest }
    >({
      query: ({ friendId, body }) => ({
        url: `/social/chat/direct/${friendId}`,
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<DirectChatMessage>) => response.data,
      invalidatesTags: ['Social'],
    }),
  }),
});

export const {
  useGetDirectMessagesQuery,
  useGetFriendRequestsQuery,
  useGetFriendsQuery,
  useGetPublicProfileQuery,
  useGetWorldChatMessagesQuery,
  useRespondFriendRequestMutation,
  useSearchSocialUsersQuery,
  useSendDirectMessageMutation,
  useSendFriendRequestMutation,
  useSendWorldChatMessageMutation,
} = socialApi;
