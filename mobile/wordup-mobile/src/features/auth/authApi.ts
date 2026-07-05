import type { LoginRequest, RegisterRequest } from '../../types/requests';
import type { ApiResponse, AuthSession, AuthUser } from '../../types/responses';
import { baseApi } from '../../services/baseApi';
import { setCurrentUser } from './authSlice';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation<AuthSession, RegisterRequest>({
      query: (body) => ({
        url: '/auth/register',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<AuthSession>) => response.data,
      invalidatesTags: ['Auth'],
    }),
    login: builder.mutation<AuthSession, LoginRequest>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<AuthSession>) => response.data,
      invalidatesTags: ['Auth'],
    }),
    getMe: builder.query<AuthUser, void>({
      query: () => '/auth/me',
      transformResponse: (response: ApiResponse<AuthUser>) => response.data,
      providesTags: ['Auth'],
      onQueryStarted: async (_arg, { dispatch, queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCurrentUser(data));
        } catch {
          // 401 handling is centralized in baseApi.
        }
      },
    }),
  }),
});

export const { useGetMeQuery, useLoginMutation, useRegisterMutation } = authApi;
