import type { ChangePasswordRequest, UpdateProfileRequest } from '../../types/requests';
import type { ApiResponse, AuthUser } from '../../types/responses';
import { baseApi } from '../../services/baseApi';
import { setCurrentUser } from '../auth/authSlice';

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query<AuthUser, void>({
      query: () => '/users/me',
      transformResponse: (response: ApiResponse<AuthUser>) => response.data,
      providesTags: ['Users'],
      onQueryStarted: async (_arg, { dispatch, queryFulfilled }) => {
        const { data } = await queryFulfilled;
        dispatch(setCurrentUser(data));
      },
    }),
    updateMe: builder.mutation<AuthUser, UpdateProfileRequest>({
      query: (body) => ({
        url: '/users/me',
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<AuthUser>) => response.data,
      invalidatesTags: ['Users', 'Auth'],
      onQueryStarted: async (_arg, { dispatch, queryFulfilled }) => {
        const { data } = await queryFulfilled;
        dispatch(setCurrentUser(data));
      },
    }),
    changePassword: builder.mutation<null, ChangePasswordRequest>({
      query: (body) => ({
        url: '/users/me/password',
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<null>) => response.data,
      invalidatesTags: ['Users'],
    }),
  }),
});

export const {
  useChangePasswordMutation,
  useGetMeQuery,
  useUpdateMeMutation,
} = usersApi;
