import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AuthSession, AuthUser } from '../../types/responses';
import {
  clearStoredAuthState,
  persistStoredAuthState,
  readStoredAuthState,
} from '../../utils/authStorage';

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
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
      persistStoredAuthState(state);
    },
    setCurrentUser: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.isAuthenticated = Boolean(state.accessToken);
      persistStoredAuthState(state);
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      clearStoredAuthState();
    },
    loadFromStorage: () => readStoredAuthState(),
  },
});

export const { loginSuccess, logout, loadFromStorage, setCurrentUser } =
  authSlice.actions;
export const authReducer = authSlice.reducer;
