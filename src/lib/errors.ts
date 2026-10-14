import { Alert } from 'react-native';

export const LOCAL_MODE_TITLE = 'Modo local';

export function getErrorMessage(error: unknown, fallback = 'Tente novamente.'): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') return error.message;
  return fallback;
}

export function showError(title: string, error: unknown, fallback?: string) {
  Alert.alert(title, getErrorMessage(error, fallback));
}
