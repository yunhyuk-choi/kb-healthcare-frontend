import { useInfiniteQuery } from '@tanstack/react-query';
import type { TaskItem, TaskStatus } from '@/shared/types/api';
import { getTasks } from '../services/taskService';
import { taskKeys } from './taskKeys';

const FIRST_PAGE = 1;

/**
 * Task list business logic: paginated infinite query over GET /api/task.
 * Flattens pages into a single `tasks` array for the virtualized list.
 * `getNextPageParam` returns undefined when `hasNext` is false → drives hasNextPage.
 * Optional `status` filters at the API level (keeps infinite scroll page sizes stable).
 */
export function useTaskList(status?: TaskStatus) {
  const query = useInfiniteQuery({
    queryKey: taskKeys.list(status),
    queryFn: ({ pageParam }) => getTasks(pageParam, status),
    initialPageParam: FIRST_PAGE,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasNext ? allPages.length + FIRST_PAGE : undefined,
  });

  const tasks: TaskItem[] = query.data?.pages.flatMap((page) => page.data) ?? [];

  return {
    tasks,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    fetchNextPage: query.fetchNextPage,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
  };
}
