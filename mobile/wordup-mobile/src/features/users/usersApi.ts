import type {
  ChangePasswordRequest,
  UpdateProfileRequest,
} from '../../types/requests';
import type { ApiResponse, AuthUser } from '../../types/responses';
import { baseApi } from '../../services/baseApi';
import { setCurrentUser } from '../auth/authSlice';

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<AuthUser, void>({
      query: () => '/users/me',
      transformResponse: (response: ApiResponse<AuthUser>) => response.data,
      providesTags: ['Users', 'Auth'],
      onQueryStarted: async (_arg, { dispatch, queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCurrentUser(data));
        } catch {
          // 401 handling is centralized in baseApi.
        }
      },
    }),
    updateMe: builder.mutation<AuthUser, UpdateProfileRequest>({
      query: (body) => ({
        url: '/users/me',
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<AuthUser>) => response.data,
      invalidatesTags: ['Users', 'Auth', 'Progress'],
      onQueryStarted: async (_arg, { dispatch, queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCurrentUser(data));
        } catch {
          // Error messaging stays inside the calling screen.
        }
      },
    }),
    changePassword: builder.mutation<null, ChangePasswordRequest>({
      query: (body) => ({
        url: '/users/me/password',
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<null>) => response.data ?? null,
    }),
  }),
});

export const {
  useChangePasswordMutation,
  useGetProfileQuery,
  useUpdateMeMutation,
} = usersApi;
