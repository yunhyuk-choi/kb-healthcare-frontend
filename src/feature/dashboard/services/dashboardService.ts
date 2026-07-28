import { api } from '@/lib/apiClient';
import type { DashboardResponse } from '@/shared/types/api';

/** GET /api/dashboard — task count metrics. */
export async function getDashboard(): Promise<DashboardResponse> {
  const res = await api.get<DashboardResponse>('/api/dashboard');
  return res.data;
}
