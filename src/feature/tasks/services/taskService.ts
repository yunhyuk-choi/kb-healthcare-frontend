import { api } from '@/lib/apiClient';
import type {
  DeleteTaskResponse,
  TaskDetailResponse,
  TaskItem,
  TaskListResponse,
  TaskStatus,
} from '@/shared/types/api';

/** GET /api/task?page=n[&status=…] — one page of the task list (optionally filtered by status). */
export async function getTasks(page: number, status?: TaskStatus): Promise<TaskListResponse> {
  const res = await api.get<TaskListResponse>('/api/task', {
    params: { page, ...(status ? { status } : {}) },
  });
  return res.data;
}

/** GET /api/task/:id — throws AxiosError(404) when not found. */
export async function getTaskDetail(id: string): Promise<TaskDetailResponse> {
  const res = await api.get<TaskDetailResponse>(`/api/task/${id}`);
  return res.data;
}

/** PATCH /api/task/:id — update the task status; resolves to the updated TaskItem. */
export async function updateTaskStatus(id: string, status: TaskStatus): Promise<TaskItem> {
  const res = await api.patch<TaskItem>(`/api/task/${id}`, { status });
  return res.data;
}

/** DELETE /api/task/:id */
export async function deleteTask(id: string): Promise<DeleteTaskResponse> {
  const res = await api.delete<DeleteTaskResponse>(`/api/task/${id}`);
  return res.data;
}
