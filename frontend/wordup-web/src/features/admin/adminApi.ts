import type {
  AdminUserListQueryParams,
  CreateAchievementRequest,
  UpdateAchievementRequest,
  UpdateUserStatusRequest,
} from '../../types/requests';
import type {
  AdminAchievement,
  AdminStatistics,
  ApiResponse,
  AuthUser,
  PaginatedData,
} from '../../types/responses';
import { baseApi } from '../../services/baseApi';

function normalizeAdminUsers(
  data: AuthUser[] | PaginatedData<AuthUser>,
): PaginatedData<AuthUser> {
  if (Array.isArray(data)) {
    return {
      items: data,
      pagination: {
        page: 1,
        limit: data.length || 1,
        totalItems: data.length,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    };
  }

  return data;
}

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStatistics: builder.query<AdminStatistics, void>({
      query: () => '/admin/statistics',
      transformResponse: (response: ApiResponse<AdminStatistics>) => response.data,
      providesTags: [{ type: 'Admin', id: 'STATS' }],
    }),
    getUsers: builder.query<PaginatedData<AuthUser>, AdminUserListQueryParams | void>({
      query: (params) => ({
        url: '/admin/users',
        params: params ?? undefined,
      }),
      transformResponse: (
        response: ApiResponse<AuthUser[] | PaginatedData<AuthUser>>,
      ) => normalizeAdminUsers(response.data),
      providesTags: (result) =>
        result
          ? [
              { type: 'Users', id: 'LIST' },
              ...result.items.map((user) => ({ type: 'Users' as const, id: user.id })),
            ]
          : [{ type: 'Users', id: 'LIST' }],
    }),
    updateUserStatus: builder.mutation<
      AuthUser,
      { id: string; body: UpdateUserStatusRequest }
    >({
      query: ({ id, body }) => ({
        url: `/admin/users/${id}/status`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<AuthUser>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Users', id: 'LIST' },
        { type: 'Users', id },
      ],
    }),
    getAdminAchievements: builder.query<AdminAchievement[], void>({
      query: () => '/admin/achievements',
      transformResponse: (response: ApiResponse<AdminAchievement[]>) => response.data,
      providesTags: (result) =>
        result
          ? [
              { type: 'Achievements', id: 'ADMIN-LIST' },
              ...result.map((achievement) => ({
                type: 'Achievements' as const,
                id: achievement.id,
              })),
            ]
          : [{ type: 'Achievements', id: 'ADMIN-LIST' }],
    }),
    createAchievement: builder.mutation<AdminAchievement, CreateAchievementRequest>({
      query: (body) => ({
        url: '/admin/achievements',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<AdminAchievement>) => response.data,
      invalidatesTags: [
        { type: 'Achievements', id: 'ADMIN-LIST' },
        { type: 'Achievements', id: 'STUDENT-LIST' },
      ],
    }),
    updateAchievement: builder.mutation<
      AdminAchievement,
      { id: string; body: UpdateAchievementRequest }
    >({
      query: ({ id, body }) => ({
        url: `/admin/achievements/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<AdminAchievement>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Achievements', id: 'ADMIN-LIST' },
        { type: 'Achievements', id: 'STUDENT-LIST' },
        { type: 'Achievements', id },
      ],
    }),
    deleteAchievement: builder.mutation<AdminAchievement, string>({
      query: (id) => ({
        url: `/admin/achievements/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<AdminAchievement>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Achievements', id: 'ADMIN-LIST' },
        { type: 'Achievements', id: 'STUDENT-LIST' },
        { type: 'Achievements', id },
      ],
    }),
  }),
});

export const {
  useCreateAchievementMutation,
  useDeleteAchievementMutation,
  useGetAdminAchievementsQuery,
  useGetStatisticsQuery,
  useGetUsersQuery,
  useUpdateAchievementMutation,
  useUpdateUserStatusMutation,
} = adminApi;
