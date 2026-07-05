import {
  createAsyncThunk,
  createListenerMiddleware,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import {
  clearAuthSession,
  readAuthSession,
  writeAuthSession,
} from '../../services/secure-storage';
import type { AuthSession, AuthUser } from '../../types/responses';

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  status: 'idle' | 'bootstrapping' | 'guest' | 'authenticated';
}

export const bootstrapAuth = createAsyncThunk('auth/bootstrap', async () => {
  return readAuthSession();
});

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  status: 'idle',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action: PayloadAction<AuthSession>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
      state.status = 'authenticated';
    },
    setCurrentUser: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.isAuthenticated = Boolean(state.accessToken);
      state.status = state.accessToken ? 'authenticated' : 'guest';
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.status = 'guest';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.pending, (state) => {
        state.status = 'bootstrapping';
      })
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        if (action.payload?.accessToken) {
          state.user = action.payload.user;
          state.accessToken = action.payload.accessToken;
          state.isAuthenticated = true;
          state.status = 'authenticated';
          return;
        }

        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.status = 'guest';
      })
      .addCase(bootstrapAuth.rejected, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.status = 'guest';
      });
  },
});

export const authPersistenceMiddleware = createListenerMiddleware();

authPersistenceMiddleware.startListening({
  actionCreator: authSlice.actions.loginSuccess,
  effect: async (action) => {
    await writeAuthSession({
      accessToken: action.payload.accessToken,
      user: action.payload.user,
    });
  },
});

authPersistenceMiddleware.startListening({
  actionCreator: authSlice.actions.setCurrentUser,
  effect: async (action, api) => {
    const state = api.getState() as { auth: AuthState };

    if (!state.auth.accessToken) {
      return;
    }

    await writeAuthSession({
      accessToken: state.auth.accessToken,
      user: action.payload,
    });
  },
});

authPersistenceMiddleware.startListening({
  actionCreator: authSlice.actions.logout,
  effect: async () => {
    await clearAuthSession();
  },
});

export const { loginSuccess, logout, setCurrentUser } = authSlice.actions;
export const authReducer = authSlice.reducer;
