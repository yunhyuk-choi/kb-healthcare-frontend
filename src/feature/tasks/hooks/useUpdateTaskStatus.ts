import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { TaskStatus } from '@/shared/types/api';
import { updateTaskStatus } from '../services/taskService';
import { taskKeys } from './taskKeys';

/**
 * Toggle/set a task's status. On success, invalidate:
 *  - the detail (so the toggle reflects the persisted state),
 *  - every list variant (taskKeys.all covers all status filters),
 *  - the dashboard counts (['dashboard']).
 */
export function useUpdateTaskStatus(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (status: TaskStatus) => updateTaskStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
