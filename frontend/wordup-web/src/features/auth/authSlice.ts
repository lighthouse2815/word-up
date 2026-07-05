import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AuthSession, AuthUser } from '../../types/responses';

export const AUTH_STORAGE_KEY = 'wordup.auth';

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
}

function readStoredAuthState(): AuthState {
  if (typeof window === 'undefined') {
    return {
      user: null,
      accessToken: null,
      isAuthenticated: false,
    };
  }

  const rawValue = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!rawValue) {
    return {
      user: null,
      accessToken: null,
      isAuthenticated: false,
    };
  }

  try {
    const parsedValue = JSON.parse(rawValue) as AuthState;
    return {
      user: parsedValue.user ?? null,
      accessToken: parsedValue.accessToken ?? null,
      isAuthenticated: Boolean(parsedValue.user && parsedValue.accessToken),
    };
  } catch {
    return {
      user: null,
      accessToken: null,
      isAuthenticated: false,
    };
  }
}

function persistAuthState(state: Pick<AuthState, 'user' | 'accessToken'>): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({
      user: state.user,
      accessToken: state.accessToken,
    }),
  );
}

function clearAuthState(): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}

const initialState: AuthState = readStoredAuthState();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action: PayloadAction<AuthSession>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
      persistAuthState(state);
    },
    setCurrentUser: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.isAuthenticated = Boolean(state.accessToken);
      persistAuthState(state);
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      clearAuthState();
    },
    loadFromStorage: () => readStoredAuthState(),
  },
});

export const { loginSuccess, logout, loadFromStorage, setCurrentUser } =
  authSlice.actions;
export const authReducer = authSlice.reducer;
