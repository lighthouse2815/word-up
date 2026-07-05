import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

type ApiErrorPayload = {
  message?: string | string[];
  errors?: string[];
};

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === 'object' && error !== null && 'status' in error;
}

function isSerializedError(error: unknown): error is SerializedError {
  return typeof error === 'object' && error !== null && 'message' in error;
}

function isApiErrorPayload(data: unknown): data is ApiErrorPayload {
  return typeof data === 'object' && data !== null;
}

export function getApiStatusCode(error: unknown): number | string | null {
  if (isFetchBaseQueryError(error)) {
    return error.status;
  }

  return null;
}

function normalizeMessage(message: string | string[] | undefined): string | null {
  if (Array.isArray(message)) {
    return message.join(', ');
  }

  if (typeof message === 'string' && message.trim().length > 0) {
    return message;
  }

  return null;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Đã có lỗi xảy ra. Vui lòng thử lại.',
): string {
  if (isFetchBaseQueryError(error)) {
    if (typeof error.data === 'string' && error.data.trim().length > 0) {
      return error.data;
    }

    if (isApiErrorPayload(error.data)) {
      const directMessage = normalizeMessage(error.data.message);
      if (directMessage) {
        return directMessage;
      }

      if (Array.isArray(error.data.errors) && error.data.errors.length > 0) {
        return error.data.errors.join(', ');
      }
    }

    if ('error' in error && typeof error.error === 'string' && error.error.trim().length > 0) {
      return error.error;
    }
  }

  if (isSerializedError(error) && typeof error.message === 'string') {
    return error.message;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
