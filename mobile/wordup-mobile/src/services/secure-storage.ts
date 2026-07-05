import * as SecureStore from 'expo-secure-store';

import { AUTH_STORAGE_KEY } from '../config/env';
import type { AuthUser } from '../types/responses';

export interface StoredAuthSession {
  accessToken: string;
  user: AuthUser | null;
}

export async function readAuthSession(): Promise<StoredAuthSession | null> {
  const rawValue = await SecureStore.getItemAsync(AUTH_STORAGE_KEY);

  if (!rawValue) {
    return null;
  }

  try {
    const parsedValue = JSON.parse(rawValue) as Partial<StoredAuthSession>;

    if (!parsedValue.accessToken) {
      return null;
    }

    return {
      accessToken: parsedValue.accessToken,
      user: parsedValue.user ?? null,
    };
  } catch {
    return null;
  }
}

export async function writeAuthSession(session: StoredAuthSession): Promise<void> {
  await SecureStore.setItemAsync(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export async function clearAuthSession(): Promise<void> {
  await SecureStore.deleteItemAsync(AUTH_STORAGE_KEY);
}
