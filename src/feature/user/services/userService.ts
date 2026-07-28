import { api } from '@/lib/apiClient';
import type { UserResponse } from '@/shared/types/api';

/** GET /api/user — the signed-in user's profile. */
export async function getUser(): Promise<UserResponse> {
  const res = await api.get<UserResponse>('/api/user');
  return res.data;
}
