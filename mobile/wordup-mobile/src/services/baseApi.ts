import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

import type { RootState } from '../app/store';
import { API_BASE_URL } from '../config/env';
import { logout } from '../features/auth/authSlice';
import { readAuthSession } from './secure-storage';

const DEFAULT_API_TIMEOUT_MS = 15000;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  timeout: DEFAULT_API_TIMEOUT_MS,
  prepareHeaders: async (headers, { getState }) => {
    const state = getState() as RootState;
    let accessToken = state.auth.accessToken;

    if (!accessToken) {
      const storedSession = await readAuthSession();
      accessToken = storedSession?.accessToken ?? null;
    }

    headers.set('accept', 'application/json');

    if (accessToken) {
      headers.set('authorization', `Bearer ${accessToken}`);
    }

    return headers;
  },
});

const baseQueryWithAuthHandling: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    api.dispatch(logout());
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'baseApi',
  baseQuery: baseQueryWithAuthHandling,
  tagTypes: [
    'Auth',
    'Users',
    'Topics',
    'Vocabularies',
    'Learning',
    'Reviews',
    'Favorites',
    'Quizzes',
    'Games',
    'Progress',
    'Achievements',
    'AI',
  ],
  endpoints: () => ({}),
});
