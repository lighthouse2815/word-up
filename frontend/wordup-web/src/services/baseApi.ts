import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

import type { RootState } from '../app/store';
import { AUTH_STORAGE_KEY, logout } from '../features/auth/authSlice';

type StoredAuthPayload = {
  accessToken?: string | null;
};

function readStoredToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const rawValue = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!rawValue) {
    return null;
  }

  try {
    const parsedValue = JSON.parse(rawValue) as StoredAuthPayload;
    return parsedValue.accessToken ?? null;
  } catch {
    return null;
  }
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as RootState;
    const accessToken = state.auth.accessToken ?? readStoredToken();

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
    'Topics',
    'Vocabularies',
    'Learning',
    'Reviews',
    'Favorites',
    'Quizzes',
    'Games',
    'Progress',
    'Achievements',
    'Users',
    'AI',
    'Admin',
    'Social',
  ],
  endpoints: () => ({}),
});
