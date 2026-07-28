import { api } from '@/lib/apiClient';
import type {
  DeleteTaskResponse,
  TaskDetailResponse,
  TaskListResponse,
} from '@/shared/types/api';

/** GET /api/task?page=n — one page of the task list. */
export async function getTasks(page: number): Promise<TaskListResponse> {
  const res = await api.get<TaskListResponse>('/api/task', { params: { page } });
  return res.data;
}

/** GET /api/task/:id — throws AxiosError(404) when not found. */
export async function getTaskDetail(id: string): Promise<TaskDetailResponse> {
  const res = await api.get<TaskDetailResponse>(`/api/task/${id}`);
  return res.data;
}

/** DELETE /api/task/:id */
export async function deleteTask(id: string): Promise<DeleteTaskResponse> {
  const res = await api.delete<DeleteTaskResponse>(`/api/task/${id}`);
  return res.data;
}
