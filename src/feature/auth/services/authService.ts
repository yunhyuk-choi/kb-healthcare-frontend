import { api } from '@/lib/apiClient';
import type { AuthTokenResponse } from '@/shared/types/api';
import type { SignInInput } from '../types/signInSchema';

/** POST /api/sign-in — returns tokens on 200, throws AxiosError on non-200. */
export async function signIn(payload: SignInInput): Promise<AuthTokenResponse> {
  const res = await api.post<AuthTokenResponse>('/api/sign-in', payload);
  return res.data;
}
