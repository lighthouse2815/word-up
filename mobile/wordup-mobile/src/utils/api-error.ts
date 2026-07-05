export function getApiErrorMessage(error: unknown, fallbackMessage: string): string {
  if (typeof error === 'object' && error) {
    if ('status' in error) {
      const status = (error as { status?: unknown }).status;

      if (status === 'TIMEOUT_ERROR') {
        return 'Request timeout. Kiem tra backend, LAN IP, Wi-Fi, va thu lai.';
      }

      if (status === 'FETCH_ERROR') {
        return 'Network request failed. Kiem tra backend, LAN IP, Wi-Fi, va Windows Firewall.';
      }
    }

    if ('data' in error) {
      const data = (error as { data?: unknown }).data;

      if (typeof data === 'string' && data.trim()) {
        return data;
      }

      if (typeof data === 'object' && data) {
        const message = (data as { message?: unknown }).message;

        if (Array.isArray(message)) {
          return message.join('\n');
        }

        if (typeof message === 'string' && message.trim()) {
          return message;
        }
      }
    }

    if ('error' in error) {
      const nestedError = (error as { error?: unknown }).error;

      if (typeof nestedError === 'string' && nestedError.trim()) {
        return nestedError;
      }
    }

    if ('message' in error) {
      const message = (error as { message?: unknown }).message;

      if (typeof message === 'string' && message.trim()) {
        return message;
      }
    }
  }

  return fallbackMessage;
}
