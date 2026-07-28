import { useQuery } from '@tanstack/react-query';
import { getStatus } from '@/lib/apiError';
import { getTaskDetail } from '../services/taskService';
import { taskKeys } from './taskKeys';

const NOT_FOUND = 404;

/** Task detail query. A 404 is an expected outcome (surfaced as `isNotFound`), not a retry. */
export function useTaskDetail(id: string) {
  const query = useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: () => getTaskDetail(id),
    retry: (failureCount, error) => getStatus(error) !== NOT_FOUND && failureCount < 1,
  });

  return {
    task: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    isNotFound: getStatus(query.error) === NOT_FOUND,
    refetch: query.refetch,
  };
}
