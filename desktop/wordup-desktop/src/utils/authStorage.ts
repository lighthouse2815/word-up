import type { AuthUser } from '../types/responses';

export const AUTH_STORAGE_KEY = 'wordup.desktop.auth';

export type StoredAuthState = {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
};

function getDefaultAuthState(): StoredAuthState {
  return {
    user: null,
    accessToken: null,
    isAuthenticated: false,
  };
}

export function readStoredAuthState(): StoredAuthState {
  if (typeof window === 'undefined') {
    return getDefaultAuthState();
  }

  const rawValue = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!rawValue) {
    return getDefaultAuthState();
  }

  try {
    const parsedValue = JSON.parse(rawValue) as Partial<StoredAuthState>;
    const user = parsedValue.user ?? null;
    const accessToken = parsedValue.accessToken ?? null;

    return {
      user,
      accessToken,
      isAuthenticated: Boolean(user && accessToken),
    };
  } catch {
    return getDefaultAuthState();
  }
}

export function persistStoredAuthState(
  state: Pick<StoredAuthState, 'user' | 'accessToken'>,
): void {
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

export function clearStoredAuthState(): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function readStoredAccessToken(): string | null {
  return readStoredAuthState().accessToken;
}
