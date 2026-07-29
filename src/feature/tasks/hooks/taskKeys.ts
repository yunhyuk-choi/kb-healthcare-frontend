import type { TaskStatus } from '@/shared/types/api';

/** Query key factory for the tasks feature (keeps invalidation consistent). */
export const taskKeys = {
  all: ['tasks'] as const,
  list: (status?: TaskStatus) => [...taskKeys.all, 'list', status ?? 'all'] as const,
  detail: (id: string) => [...taskKeys.all, 'detail', id] as const,
};
