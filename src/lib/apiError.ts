import { AxiosError } from 'axios';
import type { ErrorResponse } from '@/shared/types/api';

/** Pull the server's `errorMessage` (OAS ErrorResponse) off an axios error, else a fallback. */
export function getErrorMessage(
  error: unknown,
  fallback = '요청 처리 중 오류가 발생했습니다.',
): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ErrorResponse | undefined;
    if (data?.errorMessage) return data.errorMessage;
  }
  return fallback;
}

/** HTTP status of an axios error, if any (e.g. to branch on 404). */
export function getStatus(error: unknown): number | undefined {
  return error instanceof AxiosError ? error.response?.status : undefined;
}
